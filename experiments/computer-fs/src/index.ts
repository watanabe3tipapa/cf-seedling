import { getWorkspace, withWorkspace } from "@cloudflare/computer";
import { DurableObject } from "cloudflare:workers";

type Env = Cloudflare.Env;

export class Agent extends withWorkspace(
  class extends DurableObject<Env> {},
  (self) => ({
    storage: (self as unknown as { ctx: DurableObjectState }).ctx.storage,
  }),
) {}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const stub = ctx.exports.Agent.get(ctx.exports.Agent.idFromName("default-workspace"));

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
      using ws = await getWorkspace(stub);
      await ws.fs.writeFile(path, content);
      return jsonResponse({ path, size: content.length }, 201);
    }

    if (url.pathname === "/api/files" && request.method === "GET" && url.searchParams.has("path")) {
      const path = url.searchParams.get("path") ?? "";
      using ws = await getWorkspace(stub);
      try {
        const content = await ws.fs.readFile(path, "utf8");
        return jsonResponse({ path, content });
      } catch {
        return jsonResponse({ error: "not found: " + path }, 404);
      }
    }

    if (url.pathname === "/api/files" && request.method === "DELETE") {
      const path = url.searchParams.get("path") ?? "";
      if (!path.startsWith("/")) {
        return jsonResponse({ error: "path が必要です。" }, 400);
      }
      using ws = await getWorkspace(stub);
      await ws.fs.rm(path, { force: true });
      return jsonResponse({ deleted: path });
    }

    if (url.pathname === "/api/files" && request.method === "GET") {
      using ws = await getWorkspace(stub);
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
<title>Computer FS — cfseedling 実験</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  input, textarea { font-size: 1rem; padding: 0.35rem 0.5rem; width: 100%; box-sizing: border-box; margin: 0.3rem 0; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; }
  pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Computer FS</h1>
<p>Durable Object の SQLite に保存する仮想ファイルシステム（Cloudflare Computer、exec なし）です。</p>
<form id="form">
  <input id="path" type="text" value="/notes.md" required>
  <textarea id="content" rows="4" required placeholder="ファイルの中身">- [ ] ship it
</textarea>
  <button type="submit">書く</button>
</form>
<p id="status" role="status"></p>
<pre id="out">（まだ読み書きしていません）</pre>
<script>
  const out = document.getElementById('out');
  const status = document.getElementById('status');
  async function refresh() {
    const list = await (await fetch('/api/files')).json();
    out.textContent = JSON.stringify(list, null, 2);
  }
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const path = document.getElementById('path').value;
    const content = document.getElementById('content').value;
    const res = await fetch('/api/files', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, content }),
    });
    status.textContent = res.ok ? '書きました: ' + path : '失敗しました';
    if (res.ok) refresh();
  });
  refresh().catch(() => { status.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
