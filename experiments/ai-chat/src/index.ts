interface Env {
  AI: Ai;
  HISTORY: KVNamespace;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const AI_MODEL = "@cf/mistral/mistral-7b-instruct-v0.1";
const SESSION_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_HISTORY = 10;
const HISTORY_TTL_SECONDS = 24 * 60 * 60;
const SYSTEM_PROMPT =
  "あなたは簡潔で丁寧な日本語の助手です。質問に短く答えてください。";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      return handleChat(request, env);
    }

    if (url.pathname === "/api/history" && request.method === "GET") {
      const session = parseSession(url);
      if (!session) return jsonResponse({ error: "session が不正です。" }, 400);
      return jsonResponse({ messages: await loadHistory(env, session) });
    }

    if (url.pathname === "/") {
      return new Response(pageHtml(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return jsonResponse({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

async function handleChat(request: Request, env: Env): Promise<Response> {
  let session = "";
  let message = "";
  try {
    const body = (await request.json()) as { session?: unknown; message?: unknown };
    session = typeof body.session === "string" ? body.session : "";
    message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
  } catch {
    return jsonResponse({ error: "JSON を送ってください。" }, 400);
  }
  if (!SESSION_PATTERN.test(session)) {
    return jsonResponse({ error: "session が不正です。" }, 400);
  }
  if (!message) {
    return jsonResponse({ error: "message が必要です。" }, 400);
  }

  const history = await loadHistory(env, session);
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: message },
  ];

  let reply = "";
  try {
    const result = (await env.AI.run(AI_MODEL, { messages })) as { response?: unknown };
    reply = typeof result.response === "string" ? result.response.trim() : "";
  } catch (error) {
    console.error("ai chat failed", error);
    return jsonResponse({ ok: false, error: "AI が利用できませんでした。" }, 502);
  }
  if (!reply) {
    return jsonResponse({ ok: false, error: "AI の応答が空でした。" }, 502);
  }

  const next: ChatMessage[] = [
    ...history,
    { role: "user" as const, content: message },
    { role: "assistant" as const, content: reply },
  ].slice(-MAX_HISTORY * 2);
  await env.HISTORY.put(`session:${session}`, JSON.stringify(next), {
    expirationTtl: HISTORY_TTL_SECONDS,
  });

  return jsonResponse({ ok: true, reply, model: AI_MODEL });
}

function parseSession(url: URL): string | null {
  const session = url.searchParams.get("session") ?? "";
  return SESSION_PATTERN.test(session) ? session : null;
}

async function loadHistory(env: Env, session: string): Promise<ChatMessage[]> {
  const raw = await env.HISTORY.get(`session:${session}`);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatMessage =>
        !!item &&
        typeof item === "object" &&
        ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
        typeof (item as ChatMessage).content === "string",
    );
  } catch {
    return [];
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
<title>AI Chat — cf 実践例</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 38rem; padding: 0 1rem; }
  .msg { margin: 0.7rem 0; padding: 0.6rem 0.8rem; border-radius: 10px; }
  .user { background: #eef3ff; }
  .assistant { background: #f4f1ea; }
  .role { font-size: 0.75rem; color: #666; }
  input { width: 72%; font-size: 1rem; padding: 0.4rem; }
  button { font-size: 1rem; padding: 0.4rem 0.9rem; cursor: pointer; }
</style>
</head>
<body>
<h1>AI Chat</h1>
<p>Workers AI（<code>@cf/mistral/mistral-7b-instruct-v0.1</code>）との小さなチャットです。履歴は KV に24時間保存します。</p>
<div id="log"></div>
<form id="form">
  <input id="message" type="text" required maxlength="1000" placeholder="質問を書く">
  <button type="submit" id="send">送る</button>
</form>
<p id="status" role="status"></p>
<script>
  const session = (() => {
    let id = localStorage.getItem('ai-chat:session');
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : 's-' + Date.now().toString(36));
      localStorage.setItem('ai-chat:session', id);
    }
    return id;
  })();
  const log = document.getElementById('log');
  const status = document.getElementById('status');
  const form = document.getElementById('form');
  function add(role, content) {
    const div = document.createElement('div');
    div.className = 'msg ' + role;
    const head = document.createElement('div');
    head.className = 'role';
    head.textContent = role === 'user' ? 'あなた' : 'AI';
    const body = document.createElement('div');
    body.textContent = content;
    div.append(head, body);
    log.appendChild(div);
  }
  async function loadHistory() {
    const res = await fetch('/api/history?session=' + encodeURIComponent(session));
    if (!res.ok) return;
    const data = await res.json();
    for (const m of data.messages) add(m.role, m.content);
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('message');
    const message = input.value.trim();
    if (!message) return;
    add('user', message);
    input.value = '';
    document.getElementById('send').disabled = true;
    status.textContent = '回答中…';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ session, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data.error || '失敗しました');
      add('assistant', data.reply);
      status.textContent = '';
    } catch (err) {
      status.textContent = err.message;
    } finally {
      document.getElementById('send').disabled = false;
    }
  });
  loadHistory().catch(() => { status.textContent = '履歴の読み込みに失敗しました'; });
</script>
</body>
</html>`;
}
