interface Env {
  JOBS: Queue<JobMessage>;
  RESULTS: KVNamespace;
}

interface JobMessage {
  id: string;
  label: string;
}

const LABEL_LIMIT = 200;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/jobs" && request.method === "POST") {
      let label = "";
      try {
        const body = (await request.json()) as { label?: unknown };
        label = typeof body.label === "string" ? body.label.trim().slice(0, LABEL_LIMIT) : "";
      } catch {
        return jsonResponse({ error: "JSON を送ってください。" }, 400);
      }
      if (!label) {
        return jsonResponse({ error: "label が必要です。" }, 400);
      }
      const id = crypto.randomUUID();
      await env.JOBS.send({ id, label });
      return jsonResponse({ id, status: "queued" }, 201);
    }

    if (url.pathname.startsWith("/api/jobs/") && request.method === "GET") {
      const id = decodeURIComponent(url.pathname.slice("/api/jobs/".length));
      const raw = await env.RESULTS.get(`job:${id}`);
      if (!raw) {
        return jsonResponse({ id, status: "pending" });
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

  async queue(batch: MessageBatch<JobMessage>, env: Env): Promise<void> {
    // Consumer: メッセージを「処理」し、結果を KV に書く。
    // 失敗時は例外を投げるとリトライされる（ここでは成功で ack する前提の最小例）。
    for (const message of batch.messages) {
      const { id, label } = message.body;
      await env.RESULTS.put(
        `job:${id}`,
        JSON.stringify({
          id,
          label,
          status: "done",
          processedAt: new Date().toISOString(),
        }),
      );
      message.ack();
    }
  },
} satisfies ExportedHandler<Env, JobMessage>;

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
<title>Queue Jobs — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  input { font-size: 1rem; padding: 0.35rem 0.5rem; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; }
  pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Queue Jobs</h1>
<p>Queues で非同期処理し、結果を KV に書きます（<code>bindings.queue()</code> + <code>triggers.queue()</code>）。</p>
<form id="form">
  <input id="label" type="text" required maxlength="200" placeholder="ジョブの名前">
  <button type="submit">投入する</button>
</form>
<p id="status" role="status"></p>
<pre id="result">（まだ投入していません）</pre>
<script>
  const status = document.getElementById('status');
  const result = document.getElementById('result');
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = document.getElementById('label').value;
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    const data = await res.json();
    if (!res.ok) { status.textContent = '投入に失敗しました'; return; }
    status.textContent = '投入しました: ' + data.id;
    const poll = async () => {
      const r = await fetch('/api/jobs/' + encodeURIComponent(data.id));
      const d = await r.json();
      result.textContent = JSON.stringify(d, null, 2);
      if (d.status === 'pending') setTimeout(poll, 1500);
      else status.textContent = '処理が終わりました';
    };
    poll();
  });
</script>
</body>
</html>`;
}
