import { XMLParser } from "fast-xml-parser";

interface Env {
  ASSETS: Fetcher;
  FAVORITES: KVNamespace;
  SUMMARIES: KVNamespace;
  AI: Ai;
  CRD_API_ORIGIN: string;
  NDL_LIB_ID: string;
}

const CACHE_TTL_SECONDS = 60 * 60;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const SUMMARY_LIMIT = 360;
const MAX_FAVORITES = 100;
const SUMMARY_INPUT_LIMIT = 2000;
const AI_MODEL = "@cf/mistral/mistral-7b-instruct-v0.1";
const CLIENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

type ResultType = "manual" | "collection";

interface NaviResult {
  id: string;
  type: ResultType;
  title: string;
  summary: string;
  rnaviUrl: string;
  crdUrl: string;
  updated: string;
  library: string;
}

interface SearchPayload {
  ok: boolean;
  query: string;
  type: ResultType;
  total: number;
  count: number;
  cached: boolean;
  results: NaviResult[];
  error?: string;
}

const parser = new XMLParser({
  ignoreAttributes: true,
  trimValues: true,
  parseTagValue: false,
  isArray: (name) => name === "result",
});

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/search") {
      return handleSearch(request, env, ctx);
    }

    if (url.pathname === "/api/favorites") {
      return handleFavorites(request, env);
    }

    if (url.pathname === "/api/summarize") {
      return handleSummarize(request, env);
    }

    if (url.pathname === "/api/health") {
      return json({ ok: true, service: "carousel-navi", time: new Date().toISOString() });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

async function handleSearch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method !== "GET") {
    return json({ ok: false, error: "GET のみ対応しています。" }, 405);
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const type = parseType(url.searchParams.get("type"));
  const limit = clampLimit(url.searchParams.get("limit"));

  if (!query) {
    return json({ ok: false, error: "検索語を入力してください。" }, 400);
  }

  if (query.length > 120) {
    return json({ ok: false, error: "検索語は 120 文字以内にしてください。" }, 400);
  }

  const cacheKey = new Request(
    `https://carousel-navi.cache/${type}/${limit}/${encodeURIComponent(query)}`,
    { method: "GET" },
  );
  const cache = getCache();

  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) {
      const payload = (await hit.json()) as SearchPayload;
      return json({ ...payload, cached: true });
    }
  }

  const upstream = buildUpstreamUrl(query, type, limit, env);

  let response: Response;
  try {
    response = await fetch(upstream, {
      headers: {
        Accept: "application/xml, text/xml",
        "User-Agent": "cf-seedling-carousel-navi/0.1 (+https://github.com/watanabe3tipapa/cf-seedling)",
      },
    });
  } catch (error) {
    console.error("upstream fetch failed", error);
    return json({ ok: false, error: "NDL API に接続できませんでした。時間をおいて再試行してください。" }, 502);
  }

  if (!response.ok) {
    console.error("upstream status", response.status);
    return json({ ok: false, error: `NDL API が ${response.status} を返しました。` }, 502);
  }

  const xml = await response.text();
  let payload: SearchPayload;
  try {
    payload = parseSearchXml(xml, query, type);
  } catch (error) {
    console.error("xml parse failed", error);
    return json({ ok: false, error: "NDL API の応答を解釈できませんでした。" }, 502);
  }

  const body = json(payload);
  body.headers.set("Cache-Control", `public, max-age=${CACHE_TTL_SECONDS}`);
  if (cache) {
    ctx.waitUntil(cache.put(cacheKey, body.clone()));
  }
  return body;
}

interface StoredFavorite {
  id: string;
  title: string;
  url: string;
  type: ResultType;
}

function favoritesKey(clientId: string): string {
  return `fav:${clientId}`;
}

function parseClientId(request: Request): string | null {
  const clientId = new URL(request.url).searchParams.get("client") ?? "";
  return CLIENT_ID_PATTERN.test(clientId) ? clientId : null;
}

function sanitizeFavorites(value: unknown): StoredFavorite[] | null {
  if (!Array.isArray(value)) return null;
  const out: StoredFavorite[] = [];
  for (const item of value.slice(0, MAX_FAVORITES)) {
    if (!item || typeof item !== "object") return null;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === "string" ? rec.id.trim().slice(0, 128) : "";
    const title = typeof rec.title === "string" ? rec.title.trim().slice(0, 300) : "";
    const url = typeof rec.url === "string" ? rec.url.trim().slice(0, 1000) : "";
    const type: ResultType = rec.type === "collection" ? "collection" : "manual";
    if (!id) return null;
    out.push({ id, title, url, type });
  }
  return out;
}

async function handleFavorites(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  const clientId = parseClientId(request);
  if (!clientId) {
    return json({ ok: false, error: "client が不正です。" }, 400);
  }
  const key = favoritesKey(clientId);

  if (request.method === "GET") {
    const raw = await env.FAVORITES.get(key);
    let favorites: StoredFavorite[] = [];
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        favorites = sanitizeFavorites(parsed) ?? [];
      } catch {
        favorites = [];
      }
    }
    return json({ ok: true, favorites });
  }

  if (request.method === "PUT") {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "JSON を送ってください。" }, 400);
    }
    const favorites = sanitizeFavorites((body as { favorites?: unknown })?.favorites);
    if (!favorites) {
      return json({ ok: false, error: "favorites の形式が不正です。" }, 400);
    }
    await env.FAVORITES.put(key, JSON.stringify(favorites));
    return json({ ok: true, count: favorites.length });
  }

  if (request.method === "DELETE") {
    await env.FAVORITES.delete(key);
    return json({ ok: true });
  }

  return json({ ok: false, error: "未対応のメソッドです。" }, 405);
}

async function summaryCacheKey(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `summary:${hex}`;
}

async function handleSummarize(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method !== "POST") {
    return json({ ok: false, error: "POST のみ対応しています。" }, 405);
  }

  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim().slice(0, SUMMARY_INPUT_LIMIT) : "";
  } catch {
    return json({ ok: false, error: "JSON を送ってください。" }, 400);
  }
  if (!text) {
    return json({ ok: false, error: "要約するテキストを送ってください。" }, 400);
  }

  const cacheKey = await summaryCacheKey(text);
  const cached = await env.SUMMARIES.get(cacheKey);
  if (cached) {
    return json({ ok: true, summary: cached, model: AI_MODEL, cached: true });
  }

  try {
    const result = (await env.AI.run(AI_MODEL, {
      messages: [
        {
          role: "system",
          content: "あなたは日本語の要約者です。渡された文章を、専門用語を避けて2文以内でやさしく言い換えてください。要約だけを返してください。",
        },
        { role: "user", content: text },
      ],
    })) as { response?: unknown };
    const summary = typeof result.response === "string" ? result.response.trim() : "";
    if (!summary) throw new Error("empty ai response");
    await env.SUMMARIES.put(cacheKey, summary, { expirationTtl: 7 * 24 * 60 * 60 });
    return json({ ok: true, summary, model: AI_MODEL, cached: false });
  } catch (error) {
    console.error("ai summarize failed", error);
    return json({ ok: true, summary: null, note: "AI要約は現在利用できません。" });
  }
}

function parseType(value: string | null): ResultType {
  return value === "collection" ? "collection" : "manual";
}

function clampLimit(value: string | null): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed)) return DEFAULT_LIMIT;
  return Math.min(Math.max(parsed, 1), MAX_LIMIT);
}

function buildUpstreamUrl(query: string, type: ResultType, limit: number, env: Env): string {
  const cql = `anywhere any ${query}`;
  const params = new URLSearchParams({
    type,
    "lib-id": env.NDL_LIB_ID,
    query: cql,
    results_num: String(limit),
    results_format: "xml",
  });
  return `${env.CRD_API_ORIGIN}/api/refsearch?${params.toString()}`;
}

function parseSearchXml(xml: string, query: string, type: ResultType): SearchPayload {
  const doc = parser.parse(xml) as {
    result_set?: {
      hit_num?: string | number;
      result?: Array<Record<string, unknown>>;
    };
  };

  const root = doc.result_set;
  if (!root) {
    throw new Error("result_set is missing");
  }

  const rawResults = root.result ?? [];
  const results: NaviResult[] = [];

  for (const item of rawResults) {
    const manual = asRecord(item.manual);
    const collection = asRecord(item.collection);
    const node = manual ?? collection;
    if (!node) continue;

    const isManual = manual !== null;
    const system = asRecord(node.system) ?? {};
    const note = asText(node.note);
    const title = asText(isManual ? node.theme : node["col-name"]);
    const summary = trimSummary(asText(isManual ? node.guide : node.outline));

    results.push({
      id: asText(node["reg-id"]) || asText(system["sys-id"]),
      type: isManual ? "manual" : "collection",
      title,
      summary,
      rnaviUrl: extractUrl(note) || asText(node.url),
      crdUrl: asText(node.url),
      updated: formatDate(asText(system["lst-date"])),
      library: asText(system["lib-name"]),
    });
  }

  return {
    ok: true,
    query,
    type,
    total: Number.parseInt(String(root.hit_num ?? results.length), 10) || results.length,
    count: results.length,
    cached: false,
    results,
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function trimSummary(value: string): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= SUMMARY_LIMIT) return normalized;
  return `${normalized.slice(0, SUMMARY_LIMIT)}…`;
}

function extractUrl(text: string): string {
  const match = text.match(/https?:\/\/[^\s]+/);
  return match ? match[0] : "";
}

function formatDate(value: string): string {
  if (!/^\d{14}$/.test(value)) return "";
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function getCache(): Cache | null {
  try {
    if (typeof caches === "undefined" || !("default" in caches)) return null;
    return (caches as unknown as { default: Cache }).default;
  } catch {
    return null;
  }
}

function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(),
    },
  });
}
