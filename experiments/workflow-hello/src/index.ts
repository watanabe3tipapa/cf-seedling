import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";

interface Env {}

interface GreeterParams {
  label: string;
}

interface GreeterResult {
  greeting: string;
  finishedAt: string;
}

export class Greeter extends WorkflowEntrypoint<Env, GreeterParams> {
  async run(event: WorkflowEvent<GreeterParams>, step: WorkflowStep): Promise<GreeterResult> {
    const greeting = await step.do("greet", async () => `こんにちは、${event.payload.label}さん`);
    await step.sleep("wait", "2 seconds");
    const finishedAt = await step.do("finish", async () => new Date().toISOString());
    return { greeting, finishedAt };
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/workflows" && request.method === "POST") {
      let label = "";
      try {
        const body = (await request.json()) as { label?: unknown };
        label = typeof body.label === "string" ? body.label.trim().slice(0, 100) : "";
      } catch {
        return jsonResponse({ error: "JSON を送ってください。" }, 400);
      }
      if (!label) {
        return jsonResponse({ error: "label が必要です。" }, 400);
      }
      const id = `greeter-${Date.now()}`;
      const instance = await ctx.exports.Greeter.create({ id, params: { label } });
      return jsonResponse({ id: instance.id, status: "created" }, 201);
    }

    if (url.pathname.startsWith("/api/workflows/") && request.method === "GET") {
      const id = decodeURIComponent(url.pathname.slice("/api/workflows/".length));
      try {
        const instance = await ctx.exports.Greeter.get(id);
        const status = await instance.status();
        return jsonResponse({ id, status: status.status, output: status.output ?? null, error: status.error ?? null });
      } catch {
        return jsonResponse({ id, status: "not-found" }, 404);
      }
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
<title>Workflow Hello — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  input { font-size: 1rem; padding: 0.35rem 0.5rem; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; }
  pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Workflow Hello</h1>
<p>Workflow（<code>exports.workflow()</code>）のインスタンスを起動し、状態をポーリングします。</p>
<form id="form">
  <input id="label" type="text" required maxlength="100" placeholder="名前">
  <button type="submit">起動する</button>
</form>
<p id="status" role="status"></p>
<pre id="result">（まだ起動していません）</pre>
<script>
  const statusEl = document.getElementById('status');
  const result = document.getElementById('result');
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = document.getElementById('label').value;
    const res = await fetch('/api/workflows', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    const data = await res.json();
    if (!res.ok) { statusEl.textContent = '起動に失敗しました'; return; }
    statusEl.textContent = '起動しました: ' + data.id;
    const poll = async () => {
      const r = await fetch('/api/workflows/' + encodeURIComponent(data.id));
      const d = await r.json();
      result.textContent = JSON.stringify(d, null, 2);
      if (d.status === 'complete' || d.status === 'errored' || d.status === 'not-found') {
        statusEl.textContent = '終了しました: ' + d.status;
      } else {
        setTimeout(poll, 1500);
      }
    };
    poll();
  });
</script>
</body>
</html>`;
}
