interface Env {
  COUNTER: KVNamespace;
}

const COUNT_KEY = "count";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/count" && request.method === "GET") {
      return jsonResponse({ count: await readCount(env) });
    }

    if (url.pathname === "/api/count" && request.method === "POST") {
      const next = (await readCount(env)) + 1;
      await env.COUNTER.put(COUNT_KEY, String(next));
      return jsonResponse({ count: next });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

async function readCount(env: Env): Promise<number> {
  const raw = await env.COUNTER.get(COUNT_KEY);
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isFinite(parsed) ? parsed : 0;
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
<title>KV Counter — cf 1.0 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 32rem; padding: 0 1rem; }
  .count { font-size: 3rem; font-weight: 700; }
  button { font-size: 1rem; padding: 0.5rem 1rem; cursor: pointer; }
</style>
</head>
<body>
<h1>KV Counter</h1>
<p>Cloudflare Workers KV に保存したカウンタです（<code>bindings.kv()</code>）。</p>
<p class="count" id="count">…</p>
<button id="inc" type="button">+1 する</button>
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
    status.textContent = '更新中…';
    const res = await fetch('/api/count', { method: 'POST' });
    const data = await res.json();
    el.textContent = data.count;
    status.textContent = '更新しました（KV は結果整合のため、表示が遅れることがあります）';
  });
  load().catch(() => { status.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
