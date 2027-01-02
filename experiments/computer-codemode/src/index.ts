import { getWorkspace, withWorkspace } from "@cloudflare/computer";
import { CodemodeBackend } from "@cloudflare/computer/backends/codemode";
import { DurableObject } from "cloudflare:workers";

type Env = Cloudflare.Env;

class AgentBase extends DurableObject<Env> {}

export class Agent extends withWorkspace(AgentBase, (self) => {
  const { ctx, env } = self as unknown as { ctx: DurableObjectState; env: Env };
  return {
    storage: ctx.storage,
    backends: [new CodemodeBackend({ loader: env.LOADER })],
  };
}) {}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const stub = env.Agent.get(env.Agent.idFromName("default-workspace"));
    const ws = await getWorkspace(stub as unknown as Parameters<typeof getWorkspace>[0]);

    if (url.pathname === "/api/files" && request.method === "POST") {
      let path = "";
      let content = "";
      try {
        const body = (await request.json()) as { path?: unknown; content?: unknown };
        path = typeof body.path === "string" ? body.path : "";
        content = typeof body.content === "string" ? body.content.slice(0, 10000) : "";
      } catch {
        return jsonResponse({ error: "JSON を送ってください。" }, 400);
      }
      if (!path.startsWith("/")) {
        return jsonResponse({ error: "path は / から始めてください。" }, 400);
      }
      await ws.fs.writeFile(path, content);
      return jsonResponse({ path, size: content.length }, 201);
    }

    if (url.pathname === "/api/exec" && request.method === "POST") {
      let code = "";
      try {
        const body = (await request.json()) as { code?: unknown };
        code = typeof body.code === "string" ? body.code.slice(0, 10000) : "";
      } catch {
        return jsonResponse({ error: "JSON を送ってください。" }, 400);
      }
      if (!code) {
        return jsonResponse({ error: "code が必要です。" }, 400);
      }
      try {
        const handle = await ws.runtime.exec(code, { backend: "codemode", encoding: "utf8" });
        const result = await handle.result();
        return jsonResponse({ ok: true, result });
      } catch (error) {
        return jsonResponse(
          { ok: false, error: error instanceof Error ? error.message : String(error) },
          502,
        );
      }
    }

    if (url.pathname === "/api/files" && request.method === "GET" && url.searchParams.has("path")) {
      const path = url.searchParams.get("path") ?? "";
      try {
        const content = await ws.fs.readFile(path, "utf8");
        return jsonResponse({ path, content });
      } catch {
        return jsonResponse({ error: "not found: " + path }, 404);
      }
    }

    if (url.pathname === "/api/files" && request.method === "GET") {
      const entries = await ws.fs.readdir("/");
      return jsonResponse({ files: entries });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function pageHtml(): string {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Computer Codemode — cfseedling 実験</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 38rem; padding: 0 1rem; }
  textarea { font-size: 0.95rem; padding: 0.35rem 0.5rem; width: 100%; box-sizing: border-box; margin: 0.3rem 0; font-family: ui-monospace, monospace; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; margin-right: 0.5rem; }
  pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Computer Codemode</h1>
<p>Codemode バックエンド（Dynamic Worker）で ECMAScript モジュールを実行します。まず fs へ書いてから、コードで読みます。</p>
<button id="seed" type="button">/notes.md を書く</button>
<button id="run" type="button">コードを実行する</button>
<p id="status" role="status"></p>
<textarea id="code" rows="6">import { readFile } from "node:fs/promises";

export default async function main() {
  const text = await readFile("/workspace/notes.md", "utf8");
  return { text, length: text.length };
}</textarea>
<pre id="out">（まだ実行していません）</pre>
<script>
  const out = document.getElementById('out');
  const status = document.getElementById('status');
  document.getElementById('seed').addEventListener('click', async () => {
    const res = await fetch('/api/files', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path: '/workspace/notes.md', content: '- [ ] ship it\\n' }),
    });
    status.textContent = res.ok ? '書きました' : '書き込みに失敗しました';
  });
  document.getElementById('run').addEventListener('click', async () => {
    status.textContent = '実行中…';
    const code = document.getElementById('code').value;
    try {
      const res = await fetch('/api/exec', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
      status.textContent = '';
    } catch (e) {
      status.textContent = '実行に失敗しました';
    }
  });
</script>
</body>
</html>`;
}
