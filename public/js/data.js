/* Data layer: one fetch to the backend API for all content + the current listener. */
const D = await fetch("/api/content", { cache: "no-store" }).then((r) => r.json());

export const DB = D;
export const ALBUMS = D.albums;
export const SONGS = D.songs;
export const NEWS = (D.news || []).map((n) => [n.type, n.title, n.body]); // [type,title,body] like the site expects
export const SITE = D.site || {};
export const me = D.me || null; // {id,email,username,role} or null

/* Player/UI state. Likes now live on the server; only prefs + queue persist locally. */
export const S = { q: [], i: -1, pos: 0, shuf: false, rep: false, on: false, liked: (D.liked || []).slice(), sort: "score", dir: -1 };
try {
  const o = JSON.parse(localStorage.getItem("ak.state") || "{}");
  S.q = Array.isArray(o.q) ? o.q.filter((id) => SONGS.some((s) => s.id === id)) : [];
  S.i = Number.isInteger(o.i) && o.i >= -1 && o.i < S.q.length ? o.i : -1;
  S.pos = +o.pos || 0;
  S.shuf = !!o.shuf; S.rep = !!o.rep;
  S.sort = o.sort || "score"; S.dir = o.dir || -1;
} catch (e) {}

export const saveState = () => { try { localStorage.setItem("ak.state", JSON.stringify({ q: S.q, i: S.i, pos: S.pos, shuf: S.shuf, rep: S.rep, sort: S.sort, dir: S.dir })) } catch (e) {} };
addEventListener("pagehide", saveState);

export const song = (id) => SONGS.find((s) => s.id === id);
export const album = (id) => ALBUMS.find((a) => a.id === id) || { id: 0, name: "Single" };
export const isLiked = (id) => S.liked.includes(id);
export const likes = (s) => s.likes;
export const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
export const num = (n) => (n || 0).toLocaleString("en-US").replace(/,/g, " ");
export const esc = (t) => String(t == null ? "" : t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

/* Login helper for gating listener actions (like / review / favorites). */
export const loginNext = () => "login.html?next=" + encodeURIComponent(location.pathname + location.search);
export const toggleLike = async (s) => {
  const r = await fetch("/api/songs/" + s.id + "/like", { method: "POST" });
  if (r.status === 401) return { auth: true };
  if (!r.ok) throw new Error("Like failed");
  const d = await r.json();
  s.likes = d.likes;
  S.liked = d.liked ? [...new Set([...S.liked, s.id])] : S.liked.filter((x) => x !== s.id);
  return { auth: false, liked: d.liked };
};
