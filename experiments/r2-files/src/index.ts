interface Env {
  FILES: R2Bucket;
}

const MAX_KEY_LENGTH = 200;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/files" && request.method === "GET") {
      const listed = await env.FILES.list({ limit: 100 });
      return jsonResponse({
        files: listed.objects.map((obj) => ({
          key: obj.key,
          size: obj.size,
          uploaded: obj.uploaded.toISOString(),
        })),
      });
    }

    if (url.pathname === "/api/files" && request.method === "POST") {
      let form: FormData;
      try {
        form = await request.formData();
      } catch {
        return jsonResponse({ error: "multipart/form-data で送ってください。" }, 400);
      }
      const file = form.get("file");
      if (!(file instanceof File)) {
        return jsonResponse({ error: "file フィールドが必要です。" }, 400);
      }
      const key = sanitizeKey(file.name);
      if (!key) {
        return jsonResponse({ error: "ファイル名が空です。" }, 400);
      }
      await env.FILES.put(key, file.stream(), {
        httpMetadata: { contentType: file.type || "application/octet-stream" },
      });
      return jsonResponse({ key, size: file.size }, 201);
    }

    if (url.pathname === "/api/files" && request.method === "DELETE") {
      const key = url.searchParams.get("key") ?? "";
      if (!key) {
        return jsonResponse({ error: "key が必要です。" }, 400);
      }
      await env.FILES.delete(key);
      return jsonResponse({ deleted: key });
    }

    if (url.pathname.startsWith("/api/files/")) {
      const key = decodeURIComponent(url.pathname.slice("/api/files/".length));
      const obj = await env.FILES.get(key);
      if (!obj) {
        return jsonResponse({ error: "not found" }, 404);
      }
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("etag", obj.httpEtag);
      return new Response(obj.body, { headers });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

function sanitizeKey(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  return base.trim().slice(0, MAX_KEY_LENGTH);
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
<title>R2 Files — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 36rem; padding: 0 1rem; }
  li { margin: 0.5rem 0; }
  button { cursor: pointer; }
</style>
</head>
<body>
<h1>R2 Files</h1>
<p>Cloudflare R2 バケットへのファイル保存です（<code>bindings.r2()</code>）。認証なしの公開実験です。</p>
<form id="form">
  <input type="file" id="file" required>
  <button type="submit">アップロード</button>
</form>
<p id="status" role="status"></p>
<ul id="list"></ul>
<script>
  const list = document.getElementById('list');
  const status = document.getElementById('status');
  async function load() {
    const res = await fetch('/api/files');
    const data = await res.json();
    list.replaceChildren(...data.files.map((f) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '/api/files/' + encodeURIComponent(f.key);
      a.textContent = f.key + ' (' + f.size + ' bytes)';
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '削除';
      del.addEventListener('click', async () => {
        await fetch('/api/files?key=' + encodeURIComponent(f.key), { method: 'DELETE' });
        load();
      });
      li.append(a, ' ', del);
      return li;
    }));
  }
  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('file');
    if (!input.files.length) return;
    const fd = new FormData();
    fd.append('file', input.files[0]);
    const res = await fetch('/api/files', { method: 'POST', body: fd });
    status.textContent = res.ok ? 'アップロードしました' : '失敗しました';
    load();
  });
  load().catch(() => { status.textContent = '読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
