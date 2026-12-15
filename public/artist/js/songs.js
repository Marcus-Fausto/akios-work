/* Edit Songs: all songs with Edit and Delete. ?q= filters (header search). */
import { $, P, C, commit, esc, art, alb, fmt } from "./artist.js";
import { ask } from "/js/dialog.js";

const term = (P.get("q") || "").toLowerCase(); if (term) document.querySelector(".search input").value = P.get("q");
function render() {
  const l = C.songs.filter((s) => (s.title + alb(s.album).name).toLowerCase().includes(term));
  $("list").innerHTML = l.length ? `<table><thead><tr><th>#</th><th>Title</th><th class="th-d">Date Released</th><th>Time</th><th></th></tr></thead><tbody>${l.map((s, n) => `<tr><td>${n + 1}</td><td><div class="tt">${art(s)}<span><b>${esc(s.title)}</b><small>${esc(alb(s.album).name)}</small></span></div></td><td class="td-d">${s.date}</td><td>${fmt(s.dur)}</td><td><a class="ib" href="song-form.html?id=${s.id}">✎ Edit</a> <button class="ib" data-del="${s.id}" aria-label="Delete">⊘</button></td></tr>`).join("")}</tbody></table>` : `<p class="empty">No songs found.</p>`;
}
document.addEventListener("click", async (e) => { const b = e.target.closest("[data-del]"); if (b && await ask("Delete this song? Its likes and reviews go with it.", { ok: "Delete", danger: true })) { C.songs = C.songs.filter((s) => s.id !== +b.dataset.del); commit(); render() } });
render();
