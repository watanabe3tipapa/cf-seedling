const API = "/api/search";
const FAV_KEY = "carousel-navi:favorites:v1";
const HISTORY_KEY = "carousel-navi:history:v1";
const CLIENT_KEY = "carousel-navi:client:v1";
const FAVORITES_API = "/api/favorites";
const SUMMARIZE_API = "/api/summarize";
const DEFAULT_QUERY = "地図";
const DEFAULT_TYPE = "manual";

const form = document.getElementById("search-form");
const input = document.getElementById("q");
const statusEl = document.getElementById("status");
const track = document.getElementById("track");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const progressBar = document.getElementById("progress-bar");
const favoritesEl = document.getElementById("favorites");
const favoritesEmpty = document.getElementById("favorites-empty");
const clearFavoritesBtn = document.getElementById("clear-favorites");
const cardTemplate = document.getElementById("card-template");
const typeRadios = [...document.querySelectorAll('input[name="type"]')];
const historyChipsEl = document.getElementById("history-chips");

let currentResults = [];
const favorites = loadFavorites();

init();

function init() {
  bindEvents();
  renderFavorites();
  renderHistory();
  pullFavorites();
  const params = new URLSearchParams(location.search);
  const query = (params.get("q") || DEFAULT_QUERY).trim();
  const type = params.get("type") === "collection" ? "collection" : DEFAULT_TYPE;
  input.value = query;
  setType(type);
  search(query, type);
}

function bindEvents() {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    search(query, selectedType());
  });

  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      const query = chip.dataset.q || DEFAULT_QUERY;
      const type = chip.dataset.type || DEFAULT_TYPE;
      input.value = query;
      setType(type);
      search(query, type);
    });
  }

  prevBtn.addEventListener("click", () => scrollByCard(-1));
  nextBtn.addEventListener("click", () => scrollByCard(1));
  track.addEventListener("scroll", updateProgress, { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") { event.preventDefault(); scrollByCard(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); scrollByCard(-1); }
  });
  enableDragScroll();
  clearFavoritesBtn.addEventListener("click", clearFavorites);
}

function selectedType() {
  const checked = typeRadios.find((radio) => radio.checked);
  return checked?.value === "collection" ? "collection" : "manual";
}

function setType(type) {
  for (const radio of typeRadios) radio.checked = radio.value === type;
}

async function search(query, type) {
  setLoading();
  const url = `${API}?q=${encodeURIComponent(query)}&type=${type}&limit=20`;

  try {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    const payload = await response.json();
    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || `検索に失敗しました (${response.status})`);
    }
    currentResults = payload.results || [];
    renderResults(payload);
    remember(query, type);
    updateUrl(query, type);
  } catch (error) {
    currentResults = [];
    track.replaceChildren();
    statusEl.textContent = `読み込めませんでした: ${error.message}`;
    statusEl.classList.add("error");
    updateProgress();
  }
}

function setLoading() {
  statusEl.classList.remove("error");
  statusEl.textContent = "読み込み中…";
  prevBtn.disabled = true;
  nextBtn.disabled = true;
  track.replaceChildren(...Array.from({ length: 4 }, () => {
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton";
    skeleton.setAttribute("aria-hidden", "true");
    return skeleton;
  }));
  progressBar.style.width = "12%";
}

function renderResults(payload) {
  track.replaceChildren();
  statusEl.classList.remove("error");

  if (!payload.results || payload.results.length === 0) {
    statusEl.textContent = `「${payload.query}」に一致する結果はありませんでした。`;
    updateProgress();
    return;
  }

  const typeLabel = payload.type === "collection" ? "特別コレクション" : "調べ方案内";
  const total = payload.total > payload.count
    ? `全 ${payload.total.toLocaleString("ja-JP")} 件中 ${payload.count} 件`
    : `${payload.count} 件`;
  statusEl.textContent = `${typeLabel} / 「${payload.query}」— ${total}${payload.cached ? "（キャッシュ）" : ""}`;

  const fragment = document.createDocumentFragment();
  for (const item of payload.results) {
    fragment.appendChild(renderCard(item));
  }
  track.appendChild(fragment);
  updateProgress();
}

function renderCard(item) {
  const node = cardTemplate.content.firstElementChild.cloneNode(true);
  node.dataset.id = item.id;
  node.classList.add(item.type === "collection" ? "is-collection" : "is-manual");

  const badge = node.querySelector(".card-badge");
  badge.textContent = item.type === "collection" ? "コレクション" : "調べ方案内";
  if (item.type === "collection") badge.classList.add("collection");

  node.querySelector(".card-date").textContent = item.updated ? `更新 ${item.updated}` : "";
  node.querySelector(".card-title").textContent = item.title || "（無題）";
  node.querySelector(".card-summary").textContent = item.summary || "概要はありません。";

  const link = node.querySelector(".card-link");
  const href = item.rnaviUrl || item.crdUrl;
  if (href) {
    link.href = href;
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
  }

  const favBtn = node.querySelector(".fav-btn");
  const isFav = favorites.some((fav) => fav.id === item.id);
  setFavState(favBtn, isFav);
  favBtn.addEventListener("click", () => toggleFavorite(item, favBtn));

  const aiBtn = node.querySelector(".ai-btn");
  const aiEl = node.querySelector(".card-ai");
  if (aiBtn && aiEl && item.summary) {
    aiBtn.addEventListener("click", () => summarize(item, aiBtn, aiEl));
  } else if (aiBtn) {
    aiBtn.disabled = true;
  }

  return node;
}

function toggleFavorite(item, button) {
  const index = favorites.findIndex((fav) => fav.id === item.id);
  if (index >= 0) {
    favorites.splice(index, 1);
    setFavState(button, false);
  } else {
    favorites.push({
      id: item.id,
      title: item.title,
      url: item.rnaviUrl || item.crdUrl,
      type: item.type,
    });
    setFavState(button, true);
  }
  saveFavorites();
  renderFavorites();
}

function setFavState(button, active) {
  button.setAttribute("aria-pressed", String(active));
  button.textContent = active ? "★" : "☆";
  button.setAttribute("aria-label", active ? "お気に入りから外す" : "お気に入りに追加");
}

function renderFavorites() {
  favoritesEl.replaceChildren();
  favoritesEmpty.hidden = favorites.length > 0;
  clearFavoritesBtn.hidden = favorites.length === 0;

  for (const fav of favorites) {
    const li = document.createElement("li");
    li.className = "fav-item";

    const link = document.createElement("a");
    link.href = fav.url || "#";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = fav.title || "（無題）";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "はずす";
    remove.setAttribute("aria-label", `${fav.title} をお気に入りから外す`);
    remove.addEventListener("click", () => {
      const index = favorites.findIndex((item) => item.id === fav.id);
      if (index >= 0) favorites.splice(index, 1);
      saveFavorites();
      renderFavorites();
      refreshCardFavStates();
    });

    li.append(link, remove);
    favoritesEl.appendChild(li);
  }
}

function refreshCardFavStates() {
  for (const card of track.querySelectorAll(".card")) {
    const id = card.dataset.id;
    const button = card.querySelector(".fav-btn");
    if (button) setFavState(button, favorites.some((fav) => fav.id === id));
  }
}

function clearFavorites() {
  favorites.length = 0;
  saveFavorites();
  renderFavorites();
  refreshCardFavStates();
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id) : [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites.slice(0, 100)));
  } catch {
    // Storage may be unavailable (private mode); favourites then stay in memory.
  }
  scheduleSync();
}

function clientId() {
  try {
    let id = localStorage.getItem(CLIENT_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(CLIENT_KEY, id);
    }
    return id;
  } catch {
    return "c-anonymous-0000";
  }
}

let syncTimer = null;
function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncFavoritesNow, 600);
}

async function syncFavoritesNow() {
  try {
    await fetch(`${FAVORITES_API}?client=${encodeURIComponent(clientId())}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorites }),
    });
  } catch {
    // Offline or server error: local copy remains the source of truth on this device.
  }
}

async function pullFavorites() {
  try {
    const response = await fetch(`${FAVORITES_API}?client=${encodeURIComponent(clientId())}`);
    if (!response.ok) return;
    const payload = await response.json();
    const remote = Array.isArray(payload.favorites) ? payload.favorites : [];
    let changed = false;
    for (const fav of remote) {
      if (fav && fav.id && !favorites.some((item) => item.id === fav.id)) {
        favorites.push(fav);
        changed = true;
      }
    }
    if (changed) {
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(favorites.slice(0, 100)));
      } catch { /* ignore */ }
      renderFavorites();
      refreshCardFavStates();
    }
  } catch {
    // Local favourites remain available offline.
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderHistory() {
  if (!historyChipsEl) return;
  const history = loadHistory();
  historyChipsEl.replaceChildren();
  historyChipsEl.hidden = history.length === 0;
  if (history.length === 0) return;
  const label = document.createElement("span");
  label.className = "chips-label";
  label.textContent = "最近:";
  historyChipsEl.appendChild(label);
  for (const entry of history.slice(0, 6)) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = entry.query;
    chip.addEventListener("click", () => {
      input.value = entry.query;
      setType(entry.type === "collection" ? "collection" : "manual");
      search(entry.query, entry.type === "collection" ? "collection" : "manual");
    });
    historyChipsEl.appendChild(chip);
  }
}

async function summarize(item, button, aiEl) {
  button.disabled = true;
  button.textContent = "要約中…";
  try {
    const response = await fetch(SUMMARIZE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: item.summary }),
    });
    const payload = await response.json();
    if (payload.summary) {
      aiEl.textContent = `要約: ${payload.summary}`;
      aiEl.hidden = false;
      button.textContent = "要約済み";
    } else {
      aiEl.textContent = payload.note || "AI要約は使えませんでした。";
      aiEl.hidden = false;
      button.textContent = "やさしく要約";
      button.disabled = false;
    }
  } catch {
    aiEl.textContent = "要約の取得に失敗しました。";
    aiEl.hidden = false;
    button.textContent = "やさしく要約";
    button.disabled = false;
  }
}

function remember(query, type) {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const history = raw ? JSON.parse(raw) : [];
    const next = [{ query, type, at: Date.now() }, ...(Array.isArray(history) ? history : [])]
      .filter((item, index, all) => all.findIndex((x) => x.query === item.query && x.type === item.type) === index)
      .slice(0, 12);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
  renderHistory();
}

function updateUrl(query, type) {
  const params = new URLSearchParams();
  params.set("q", query);
  if (type !== DEFAULT_TYPE) params.set("type", type);
  const next = `${location.pathname}?${params.toString()}`;
  history.replaceState(null, "", next);
}

function scrollByCard(direction) {
  const card = track.querySelector(".card, .skeleton");
  const gap = 16;
  const amount = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.9;
  track.scrollBy({ left: direction * amount, behavior: "smooth" });
}

function enableDragScroll() {
  let down = false;
  let startX = 0;
  let startScroll = 0;
  let moved = false;

  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    down = true;
    moved = false;
    startX = event.clientX;
    startScroll = track.scrollLeft;
  });

  track.addEventListener("pointermove", (event) => {
    if (!down) return;
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 4 && !moved) {
      moved = true;
      track.classList.add("dragging");
      track.setPointerCapture(event.pointerId);
    }
    if (moved) track.scrollLeft = startScroll - dx;
  });

  const end = () => {
    down = false;
    track.classList.remove("dragging");
  };
  track.addEventListener("pointerup", end);
  track.addEventListener("pointercancel", end);
  track.addEventListener("click", (event) => {
    if (moved) {
      event.preventDefault();
      moved = false;
    }
  }, true);
}

function updateProgress() {
  const max = track.scrollWidth - track.clientWidth;
  const ratio = max <= 0 ? 1 : Math.min(1, Math.max(0, track.scrollLeft / max));
  const width = 12 + ratio * 88;
  progressBar.style.width = `${width}%`;
  prevBtn.disabled = currentResults.length === 0 || track.scrollLeft <= 1;
  nextBtn.disabled = currentResults.length === 0 || track.scrollLeft >= max - 1;
}
