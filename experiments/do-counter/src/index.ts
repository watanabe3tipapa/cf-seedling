import { DurableObject } from "cloudflare:workers";

interface Env {}

export class Counter extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/increment" && request.method === "POST") {
      const next = (await this.readCount()) + 1;
      await this.ctx.storage.put("count", next);
      return jsonResponse({ count: next });
    }

    if (url.pathname === "/reset" && request.method === "POST") {
      await this.ctx.storage.put("count", 0);
      return jsonResponse({ count: 0 });
    }

    return jsonResponse({ count: await this.readCount() });
  }

  private async readCount(): Promise<number> {
    const value = await this.ctx.storage.get<number>("count");
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/count" && request.method === "GET") {
      return counterStub(ctx).fetch("https://counter/count");
    }

    if (url.pathname === "/api/count" && request.method === "POST") {
      return counterStub(ctx).fetch("https://counter/increment", { method: "POST" });
    }

    if (url.pathname === "/api/reset" && request.method === "POST") {
      return counterStub(ctx).fetch("https://counter/reset", { method: "POST" });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

function counterStub(ctx: ExecutionContext) {
  const id = ctx.exports.Counter.idFromName("global-counter");
  return ctx.exports.Counter.get(id);
}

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
<title>DO Counter — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 32rem; padding: 0 1rem; }
  .count { font-size: 3rem; font-weight: 700; }
  button { font-size: 1rem; padding: 0.5rem 1rem; cursor: pointer; margin-right: 0.5rem; }
</style>
</head>
<body>
<h1>DO Counter</h1>
<p>Durable Object（SQLite バックエンド）に保存した厳密なカウンタです（<code>ctx.exports.Counter</code>）。</p>
<p class="count" id="count">…</p>
<button id="inc" type="button">+1 する</button>
<button id="reset" type="button">リセット</button>
<p id="status" role="status"></p>
<script>
  const el = document.getElementById('count');
  const status = document.getElementById('status');
  async function load() {
    const res = await fetch('/api/count');
    const data = await res.json();
    el.textContent = data.count;
  }
  document.getElementById('inc').addEventListener('click', async () => {
    const res = await fetch('/api/count', { method: 'POST' });
    el.textContent = (await res.json()).count;
    status.textContent = '更新しました（DO が直列化するため、取りこぼしなし）';
  });
  document.getElementById('reset').addEventListener('click', async () => {
    const res = await fetch('/api/reset', { method: 'POST' });
    el.textContent = (await res.json()).count;
    status.textContent = 'リセットしました';
  });
  load().catch(() => { status.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
