interface Env {
  RUNS: KVNamespace;
}

interface RunRecord {
  cron: string;
  scheduledTime: string;
  executedAt: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/last") {
      const raw = await env.RUNS.get("last");
      if (!raw) {
        return jsonResponse({ status: "not-run-yet" });
      }
      return new Response(raw, {
        headers: { "content-type": "application/json; charset=utf-8" },
      });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const record: RunRecord = {
      cron: controller.cron,
      scheduledTime: new Date(controller.scheduledTime).toISOString(),
      executedAt: new Date().toISOString(),
    };
    ctx.waitUntil(env.RUNS.put("last", JSON.stringify(record)));
    console.log("cron-ping run", record);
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
<title>Cron Ping — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Cron Ping</h1>
<p>5分ごとの定期実行（<code>triggers.scheduled()</code>）の最後の実行結果です。結果は KV に保存しています。</p>
<pre id="last">読み込み中…</pre>
<button id="reload" type="button">再読み込み</button>
<script>
  const el = document.getElementById('last');
  async function load() {
    const res = await fetch('/api/last');
    el.textContent = JSON.stringify(await res.json(), null, 2);
  }
  document.getElementById('reload').addEventListener('click', load);
  load().catch(() => { el.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
