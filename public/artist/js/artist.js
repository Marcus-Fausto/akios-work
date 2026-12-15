import { tell } from "/js/dialog.js";

/* Artist Domain shared: backend auth guard, content store, header + side panel, helpers, dialog. */
const P = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };

/* Guard: only the artist account gets in. Everything loads from the backend. */
let ME = null;
try { ME = (await (await fetch("/api/auth/me", { cache: "no-store" })).json()).user } catch (e) {}
if (!ME || ME.role !== "ARTIST") { location.replace("login.html"); throw new Error("Not signed in as the artist.") }

let C;
try {
  C = await fetch("/api/artist/content", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json() });
} catch (e) { alert("Could not load your content from the backend: " + e.message); throw e }

/* Persist the whole content store (albums, songs, news, site) to the backend. */
const commit = async () => {
  try {
    const r = await fetch("/api/artist/content", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ albums: C.albums, songs: C.songs, news: C.news, site: C.site }),
    });
    if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.error || "HTTP " + r.status) }
  } catch (e) { alert("Saving to the backend failed: " + e.message) }
};

const nid = (l) => l.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const num = (n) => n.toLocaleString("en-US").replace(/,/g, " ");
const art = (o) => `<div class="ph">${o && o.cover ? `<img src="${o.cover}" alt="">` : "PLACEHOLDER"}</div>`;
const alb = (id) => C.albums.find((a) => a.id === id) || { id: 0, name: "Single" };
const today = () => new Date().toISOString().slice(0, 10);
/* resize a chosen image to a small data URL so it fits in the database */
const readImg = (file, cb) => { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"), s = Math.min(1, 500 / Math.max(i.width, i.height)); c.width = i.width * s; c.height = i.height * s; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", .8)) }; i.src = r.result }; r.readAsDataURL(file) };
/* small reusable edit dialog */
function ask(title, fields, onSave, onDel) {
  let d = $("dlg"); if (!d) { document.body.insertAdjacentHTML("beforeend", '<dialog id="dlg"><form method="dialog" id="df"></form></dialog>'); d = $("dlg") }
  $("df").innerHTML = `<h3>${title}</h3>` + fields.map((f) => `<label>${f.label}${f.type === "select" ? `<select name="${f.k}">${f.opts.map((o) => `<option ${o === f.value ? "selected" : ""}>${o}</option>`).join("")}</select>` : f.type === "text" ? `<input name="${f.k}" value="${esc(f.value)}">` : `<textarea name="${f.k}" rows="${f.rows || 5}">${esc(f.value)}</textarea>`}</label>`).join("") + `<div class="dbtn"><button type="button" id="dc">Cancel</button>${onDel ? '<button type="button" id="dd" class="danger">Delete</button>' : ""}<button class="primary">Save</button></div>`;
  $("dc").onclick = () => d.close(); if (onDel) $("dd").onclick = () => { d.close(); onDel() };
  $("df").onsubmit = () => { const v = Object.fromEntries(new FormData($("df"))); d.close(); onSave(v) };
  d.showModal();
}
/* shell */
/* Monochrome stroke icons so the search + announcement symbols match the other sidebar glyphs. */
const icon = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = { search: icon('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'), megaphone: icon('<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>') };
const page = document.body.dataset.page, hash = location.hash.slice(1);
const here = { "album-form": "albums", "song-form": "songs" }[page] || (page === "home" && hash ? hash : page);
const NAV = [["account.html", "account", "◔", "Account & Settings"], ["home.html", "home", "⌂", "Home"], ["albums.html", "albums", "▤", "Edit Albums"], ["songs.html", "songs", "♫", "Edit Songs"], ["reviews.html", "reviews", "✉", "Notifications"], 0, ["home.html#favorites", "favorites", "♡", "Favorites"], ["home.html#announcements", "announcements", IC.megaphone, "Announcements"], ["home.html#news", "news", "▦", "News"], ["home.html#about", "about", "ⓘ", "About"], 0, ["../index.html", "listener", "↗", "View as listener"]];
document.body.insertAdjacentHTML("afterbegin", `<header><a class="brand" href="home.html"><img src="/logo.svg" alt="">AKIOSTIC</a>
<form class="search" action="songs.html"><input name="q" type="search" placeholder="Search your songs" aria-label="Search"><button aria-label="Search">${IC.search}</button></form><button id="menu" aria-label="Menu">☰</button></header>
<nav aria-label="Main">${NAV.map((n) => n ? `<a href="${n[0]}" class="${n[1] === here ? "on" : ""}"><i>${n[2]}</i>${n[3]}</a>` : "<hr>").join("")}</nav>`);
document.querySelector("main")?.insertAdjacentHTML("afterend", `
  <div class="sitefoot">
    <div class="sf-links">
      <a href="home.html">Home</a>
      <a href="albums.html">Edit Albums</a>
      <a href="songs.html">Edit Songs</a>
      <a href="account.html">Account</a>
    </div>
    <small>© ${new Date().getFullYear()} AKIOSTIC · Artist Domain</small>
  </div>`);
window.addEventListener("hashchange", () => {
  if (page !== "home") return;
  const h = location.hash.slice(1) || "home";
  document.querySelectorAll("nav a").forEach((a) => {
    const href = a.getAttribute("href");
    const key = href.includes("#") ? href.split("#")[1] : href === "home.html" ? "home" : "";
    a.classList.toggle("on", key === h);
  });
});
const pref = ls("ak.anav"); document.body.classList.toggle("nav-open", pref ? pref === "1" : innerWidth > 860);
$("menu").onclick = () => ls("ak.anav", document.body.classList.toggle("nav-open") ? "1" : "0");

export { P, $, ls, ME, C, commit, nid, esc, fmt, num, art, alb, today, readImg, ask, hash, page };
