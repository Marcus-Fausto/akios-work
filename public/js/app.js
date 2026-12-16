/* Shared: shell (header + side panel + player bar), helpers, player. Page modules set window.render() (and optionally window.ctx()). */
import { ALBUMS, SONGS, NEWS, SITE, S, me, song, album, isLiked, likes, fmt, num, esc, saveState, loginNext, toggleLike } from "./data.js";

export { ALBUMS, SONGS, NEWS, SITE, S, me, song, album, isLiked, likes, fmt, num, esc, loginNext };
export const P = new URLSearchParams(location.search);
export const $ = (id) => document.getElementById(id);
const art = (o) => `<div class="ph">${o && o.cover ? `<img src="${o.cover}" alt="">` : "PLACEHOLDER"}</div>`;
const card = (a) => `<a class="card" href="album.html?id=${a.id}"><div class="sq">${art(a)}</div><div class="meta"><div><b>${a.name}</b><small>${a.genre} - ${a.date}</small></div><div class="sc">${a.score || "–"}<small>10</small></div></div></a>`;
const sortAlbums = () => [...ALBUMS].sort((a, b) => (S.sort === "name" ? a.name.localeCompare(b.name) : S.sort === "date" ? a.date.localeCompare(b.date) : a.score - b.score) * S.dir);
const tools = () => `<div class="tools"><label>Album: <select id="pick"><option value="">Select an album</option>${ALBUMS.map((a) => `<option value="${a.id}">${a.name}</option>`).join("")}</select></label><span>Sort: <select id="sort">${["score", "date", "name"].map((k) => `<option value="${k}" ${S.sort === k ? "selected" : ""}>${k[0].toUpperCase() + k.slice(1)}</option>`).join("")}</select> <button id="dir" aria-label="Toggle sort direction">${S.dir > 0 ? "↑" : "↓"}</button></span></div>`;
const rows = (l) => l.length ? `<table><thead><tr><th>#</th><th>Title</th><th class="th-d">Date Released</th><th>Likes</th><th>Time</th></tr></thead><tbody>${l.map((s, n) => `<tr class="song ${S.q[S.i] === s.id ? "now" : ""}" tabindex="0" data-s="${s.id}"><td>${S.q[S.i] === s.id && S.on ? "♪" : n + 1}</td><td><div class="tt">${art(s)}<span><a href="song.html?id=${s.id}"><b>${s.title}</b></a><small>${album(s.album).name}</small></span></div></td><td class="td-d">${s.date}</td><td>${num(likes(s))} likes</td><td>${fmt(s.dur)}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">Nothing here yet.</p>`;
export { art, card, sortAlbums, tools, rows, start };
/* Log in first, then come back to this page. */
export const requireAuth = () => { location.href = loginNext(); };

/* ---- shell ---- */
/* Monochrome stroke icons so the search + announcement symbols match the other sidebar glyphs. */
const icon = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = { mic: icon('<circle cx="16" cy="7" r="5"/><path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/>'), vol: icon('<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>'), search: icon('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'), megaphone: icon('<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>') };
const page = document.body.dataset.page, hash = location.hash.slice(1);
const here = page === "songs" && P.get("view") === "liked" ? "liked" : page === "album" ? "albums" : page === "song" ? "songs" : page === "home" && hash ? hash : page;
const NAV = [["index.html", "home", "⌂", "Home"], ["albums.html", "albums", "▤", "Albums"], ["songs.html", "songs", "♫", "Songs"], ["songs.html?view=liked", "liked", "♥", "Liked Songs"], 0, ["index.html#discover", "discover", "◎", "Discover"], ["index.html#favorites", "favorites", "♡", "Favorites"], ["index.html#announcements", "announcements", IC.megaphone, "Announcements"], ["index.html#news", "news", "▦", "News"], ["index.html#about", "about", "ⓘ", "About"], 0,
  ...(me && me.role === "ARTIST" ? [["artist/home.html", "artist", "✎", "Artist Domain"]] : []),
  me ? ["logout", "logout", "⇥", "Log out (" + esc(me.username) + ")"] : ["login.html", "login", "➜", "Log in / Sign up"]];
document.body.insertAdjacentHTML("afterbegin", `<header><a class="brand" href="index.html"><img src="/logo.svg" alt="">AKIOSTIC</a>
<form class="search" action="songs.html"><input name="q" type="search" placeholder="Search songs and albums" aria-label="Search"><button aria-label="Search">${IC.search}</button></form><button id="menu" aria-label="Menu">☰</button></header>
<nav aria-label="Main">${NAV.map((n) => n ? `<a href="${n[0]}" ${n[1] === "logout" ? 'id="navout"' : ""} data-k="${n[1]}" class="${n[1] === here ? "on" : ""}"><i>${n[2]}</i>${n[3]}</a>` : "<hr>").join("")}</nav>`);
document.body.insertAdjacentHTML("beforeend", `<footer><div class="np"><div class="ph" id="npc"></div><div><b id="npt"></b><small id="npa"></small></div><button id="npl" aria-label="Like"></button></div>
<div class="ctl"><div class="btns"><button id="shuf" aria-label="Shuffle">⇄</button><button id="prev" aria-label="Previous">⏮</button><button id="play" class="pl"></button><button id="next" aria-label="Next">⏭</button><button id="rep" aria-label="Repeat">↻</button></div><div class="bar"><span id="cur">0:00</span><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Seek"><span id="dur">0:00</span></div></div>
<div class="right"><button id="lyr" aria-label="Lyrics">${IC.mic}</button><button id="que" aria-label="All songs">☰♪</button><span aria-hidden="true">${IC.vol}</span><input id="vol" type="range" min="0" max="100" value="80" aria-label="Volume"></div></footer>`);
document.querySelector("main").insertAdjacentHTML("afterend", `
  <div class="sitefoot">
    <div class="sf-links">
      <a href="index.html">Home</a>
      <a href="albums.html">Albums</a>
      <a href="songs.html">Songs</a>
      <a href="index.html#about">About</a>
    </div>
    <small>© ${new Date().getFullYear()} AKIOSTIC. All rights reserved.</small>
  </div>`);
window.addEventListener("hashchange", () => {
  if (page !== "home") return;
  const h = location.hash.slice(1) || "home";
  document.querySelectorAll("nav a").forEach((a) => {
    const href = a.getAttribute("href");
    const key = href.includes("#") ? href.split("#")[1] : href === "index.html" ? "home" : "";
    a.classList.toggle("on", key === h);
  });
});
const pref = localStorage.getItem("ak.nav");
document.body.classList.toggle("nav-open", pref ? pref === "1" : innerWidth > 860);
$("menu").onclick = () => localStorage.setItem("ak.nav", document.body.classList.toggle("nav-open") ? "1" : "0");

/* ---- player ---- */
const audio = new Audio(); let timer; audio.volume = .8;
const cur = () => song(S.q[S.i]);
function bar() {
  const s = cur(), l = s && isLiked(s.id);
  $("npt").textContent = s ? s.title : "Nothing playing"; $("npa").textContent = s ? "Song • " + album(s.album).name : "Pick a song";
  $("npc").innerHTML = s && s.cover ? `<img src="${s.cover}" alt="">` : "";
  $("play").textContent = S.on ? "❚❚" : "▶"; $("play").setAttribute("aria-label", S.on ? "Pause" : "Play");
  $("dur").textContent = s ? fmt(s.dur) : "0:00"; $("npl").textContent = l ? "♥" : "♡";
  $("npl").classList.toggle("liked", !!l);
  $("shuf").classList.toggle("on", S.shuf); $("rep").classList.toggle("on", S.rep);
}
function tick() { const s = cur(); if (!s) return; $("cur").textContent = fmt(S.pos); $("seek").value = Math.round(S.pos / s.dur * 1000) }
function changed() { bar(); saveState(); window.render && window.render() }
function load(i, keep) { S.i = i; if (!keep) S.pos = 0; const s = cur(); s.src ? (audio.src = s.src, keep && (audio.currentTime = S.pos)) : audio.removeAttribute("src"); bar(); tick() }
function play() {
  const s = cur(); if (!s) return; S.on = true; clearInterval(timer);
  s.src ? audio.play() : timer = setInterval(() => { S.pos += .25; tick(); if (S.pos >= s.dur) next(true) }, 250); changed();
}
function pause() { S.on = false; clearInterval(timer); audio.pause(); changed() }
function next(auto) {
  if (!S.q.length) return; if (auto && S.rep) { load(S.i); return play() }
  let n = S.shuf ? Math.floor(Math.random() * S.q.length) : S.i + 1;
  if (n >= S.q.length) { if (auto) return pause(); n = 0 } load(n); play();
}
function start(id) { S.q = (typeof window.ctx === "function" ? window.ctx() : SONGS).map((s) => s.id); if (!S.q.includes(id)) S.q = SONGS.map((s) => s.id); load(S.q.indexOf(id)); play() }
window.startSong = start;
audio.ontimeupdate = () => { S.pos = audio.currentTime; tick() }; audio.onended = () => next(true);
$("play").onclick = () => S.i < 0 ? start(SONGS[0].id) : S.on ? pause() : play();
$("next").onclick = () => next(false);
$("prev").onclick = () => { if (S.pos > 3) { S.pos = 0; audio.currentTime = 0; tick() } else if (S.i > 0) { load(S.i - 1); play() } };
$("shuf").onclick = () => { S.shuf = !S.shuf; changed() }; $("rep").onclick = () => { S.rep = !S.rep; changed() };
$("seek").oninput = (e) => { const s = cur(); if (!s) return; S.pos = e.target.value / 1000 * s.dur; if (s.src) audio.currentTime = S.pos; tick() };
$("vol").oninput = (e) => audio.volume = e.target.value / 100;
$("npl").onclick = async () => {
  const s = cur(); if (!s) return;
  if (!me) return requireAuth();
  const d = await toggleLike(s); if (d.auth) return requireAuth();
  changed();
};
$("lyr").onclick = () => {
  const s = cur();
  if (!s) return;
  const onIt = document.body.dataset.page === "song" && +P.get("id") === s.id;
  go(onIt ? (s.album ? "album.html?id=" + s.album : "songs.html") : "song.html?id=" + s.id);
};
document.querySelector(".np").onclick = (e) => { if (e.target.closest("#npl")) return; if (cur()) go("song.html?id=" + cur().id) };
$("que").onclick = () => go("songs.html");
const navout = $("navout"); if (navout) navout.onclick = async (e) => { e.preventDefault(); await fetch("/api/auth/logout", { method: "POST" }); location.href = "index.html" };
if (cur()) load(S.i, true); else bar();

/* ---- shared events ---- */
document.addEventListener("click", (e) => {
  const t = e.target, r = t.closest("[data-s]");
  if (r && !t.closest("a")) return start(+r.dataset.s);
  if (t.id === "dir") { S.dir *= -1; changed() }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "sort") { S.sort = e.target.value; changed() }
  if (e.target.id === "pick" && e.target.value) go("album.html?id=" + e.target.value);
});
document.addEventListener("keydown", (e) => {
  const r = e.target.closest && e.target.closest("tr[data-s]"); if (r && e.key === "Enter") start(+r.dataset.s);
  if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName)) { e.preventDefault(); $("play").click() }
});

/* ---- keep the music playing: switch pages without reloading ---- */
const SHELL_PAGES = /(^|\/)(index|albums|album|songs|song)\.html$/;
const SKIP_CSS = /base\.css|fonts\.googleapis/;
const pageCss = (d) => [...d.querySelectorAll('link[rel="stylesheet"]')].filter((l) => !SKIP_CSS.test(l.getAttribute("href")));
const pageKey = () => {
  const page = document.body.dataset.page, hash = location.hash.slice(1);
  return page === "songs" && P.get("view") === "liked" ? "liked" : page === "album" ? "albums" : page === "song" ? "songs" : page === "home" && hash ? hash : page;
};
let at = location.pathname + location.search, navId = 0;

async function go(url, push = true) {
  const u = new URL(url, location.href);
  if (u.origin !== location.origin || !SHELL_PAGES.test(u.pathname)) { location.href = u.href; return; }
  try {
    const html = await fetch(u.href, { cache: "no-store" }).then((r) => r.text());
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main"), script = doc.querySelector('script[type="module"]');
    if (!main || !script) throw new Error("not a player page");

    /* load the new page's stylesheet first, drop the old one after the swap */
    const old = pageCss(document), want = pageCss(doc).map((l) => l.getAttribute("href"));
    await Promise.all(want.filter((h) => !old.some((l) => l.getAttribute("href") === h)).map((h) => new Promise((ok) => {
      const l = document.createElement("link");
      l.rel = "stylesheet"; l.href = h; l.onload = l.onerror = ok;
      document.head.appendChild(l);
    })));

    if (push) history.pushState(null, "", u.href);
    at = u.pathname + u.search;
    [...P.keys()].forEach((k) => P.delete(k));
    u.searchParams.forEach((v, k) => P.append(k, v));
    document.title = doc.title;
    document.body.dataset.page = doc.body.dataset.page;
    document.querySelector("main").replaceWith(main);
    old.filter((l) => !want.includes(l.getAttribute("href"))).forEach((l) => l.remove());
    window.render = window.ctx = undefined;
    document.querySelectorAll("nav a[data-k]").forEach((a) => a.classList.toggle("on", a.dataset.k === pageKey()));
    scrollTo(0, 0);
    await import(new URL(script.getAttribute("src"), u.href).href + "?n=" + ++navId);
  } catch (err) {
    location.href = u.href;
  }
}

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href]");
  if (!a || a.target || a.hasAttribute("download")) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !SHELL_PAGES.test(u.pathname)) return;
  if (u.hash && u.pathname + u.search === at) return;
  e.preventDefault();
  go(u.href);
});
addEventListener("popstate", () => { if (location.pathname + location.search !== at) go(location.href, false); });
document.addEventListener("submit", (e) => {
  if (!e.target.matches("form.search")) return;
  e.preventDefault();
  go("songs.html?" + new URLSearchParams(new FormData(e.target)));
});

/* ---- search suggestions: same look as the other dropdowns ---- */
const sbox = document.querySelector(".search input");
const sugg = document.createElement("div");
sugg.className = "sugg";
sugg.hidden = true;
sbox.parentElement.appendChild(sugg);
sbox.setAttribute("autocomplete", "off");

const recent = () => { try { return JSON.parse(localStorage.getItem("ak.recent")) || []; } catch { return []; } };
const remember = (q) => {
  q = q.trim();
  if (!q) return;
  localStorage.setItem("ak.recent", JSON.stringify([q, ...recent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5)));
};

function showSugg() {
  const q = sbox.value.trim().toLowerCase();
  let html = "";
  if (!q) {
    const r = recent();
    if (r.length) html = `<h4>Recent searches</h4>` + r.map((t) => `<div class="si" data-go="songs.html?q=${encodeURIComponent(t)}">${esc(t)}</div>`).join("");
  } else {
    const songs = SONGS.filter((s) => s.title.toLowerCase().includes(q)).slice(0, 4).map((s) => `<div class="si" data-go="song.html?id=${s.id}">${esc(s.title)}<small>Song</small></div>`);
    const albums = ALBUMS.filter((a) => a.name.toLowerCase().includes(q)).slice(0, 3).map((a) => `<div class="si" data-go="album.html?id=${a.id}">${esc(a.name)}<small>Album</small></div>`);
    html = [...songs, ...albums].join("");
  }
  sugg.innerHTML = html;
  sugg.hidden = !html;
}

sbox.addEventListener("focus", showSugg);
sbox.addEventListener("input", showSugg);
sbox.addEventListener("keydown", (e) => { if (e.key === "Escape") { sugg.hidden = true; sbox.blur(); } });
sbox.form.addEventListener("submit", () => { remember(sbox.value); sugg.hidden = true; });
sugg.addEventListener("mousedown", (e) => {
  const it = e.target.closest(".si");
  if (!it) return;
  e.preventDefault();
  remember(it.firstChild.textContent);
  sugg.hidden = true;
  sbox.blur();
  go(it.dataset.go);
});
document.addEventListener("click", (e) => { if (!e.target.closest(".search")) sugg.hidden = true; });