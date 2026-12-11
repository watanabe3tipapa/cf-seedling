interface Env {
  MEMOS: D1Database;
}

interface MemoRow {
  id: number;
  body: string;
  created_at: string;
}

let schemaReady: Promise<void> | undefined;

function ensureSchema(db: D1Database): Promise<void> {
  schemaReady ??= db
    .prepare(
      "CREATE TABLE IF NOT EXISTS memos (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL, created_at TEXT NOT NULL)",
    )
    .run()
    .then(() => undefined);
  return schemaReady;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/memos" && request.method === "GET") {
      await ensureSchema(env.MEMOS);
      const { results } = await env.MEMOS.prepare(
        "SELECT id, body, created_at FROM memos ORDER BY id DESC",
      ).all<MemoRow>();
      return jsonResponse({ memos: results });
    }

    if (url.pathname === "/api/memos" && request.method === "POST") {
      const body = await readBody(request);
      if (!body) {
        return jsonResponse({ error: "body は必須です" }, 400);
      }
      await ensureSchema(env.MEMOS);
      const createdAt = new Date().toISOString();
      const inserted = await env.MEMOS.prepare(
        "INSERT INTO memos (body, created_at) VALUES (?, ?)",
      )
        .bind(body, createdAt)
        .run();
      return jsonResponse(
        { id: inserted.meta.last_row_id, body, created_at: createdAt },
        201,
      );
    }

    if (url.pathname === "/api/memos" && request.method === "DELETE") {
      const id = Number.parseInt(url.searchParams.get("id") ?? "", 10);
      if (!Number.isFinite(id)) {
        return jsonResponse({ error: "id が必要です" }, 400);
      }
      await ensureSchema(env.MEMOS);
      await env.MEMOS.prepare("DELETE FROM memos WHERE id = ?").bind(id).run();
      return jsonResponse({ deleted: id });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

async function readBody(request: Request): Promise<string> {
  try {
    const data = (await request.json()) as { body?: unknown };
    const body = typeof data.body === "string" ? data.body.trim() : "";
    return body.slice(0, 500);
  } catch {
    return "";
  }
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
<title>D1 Memo — cf 1.0 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  textarea { width: 100%; box-sizing: border-box; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; }
  li { margin: 0.6rem 0; }
  .meta { color: #666; font-size: 0.8rem; }
</style>
</head>
<body>
<h1>D1 Memo</h1>
<p>Cloudflare D1 に保存するメモです（<code>bindings.d1()</code>）。</p>
<form id="form">
  <textarea id="body" rows="3" maxlength="500" placeholder="メモを書く"></textarea>
  <p><button type="submit">保存する</button></p>
</form>
<p id="status" role="status"></p>
<ul id="list"></ul>
<script>
  const list = document.getElementById('list');
  const status = document.getElementById('status');
  async function load() {
    const res = await fetch('/api/memos');
    const data = await res.json();
    list.replaceChildren(...data.memos.map((m) => {
      const li = document.createElement('li');
      const text = document.createElement('div');
      text.textContent = m.body;
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = m.created_at + ' ';
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '削除';
      del.addEventListener('click', async () => {
        await fetch('/api/memos?id=' + m.id, { method: 'DELETE' });
        load();
      });
      meta.appendChild(del);
      li.append(text, meta);
      return li;
    }));
  }
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = document.getElementById('body').value;
    const res = await fetch('/api/memos', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    if (!res.ok) { status.textContent = '保存できませんでした'; return; }
    document.getElementById('body').value = '';
    status.textContent = '保存しました';
    load();
  });
  load().catch(() => { status.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
