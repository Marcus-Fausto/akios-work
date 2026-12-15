/* Album Upload / Album Editing (?id= for editing). Songs are added from existing songs; upload new ones on the song page. */
import { $, P, C, commit, nid, today, esc, art, fmt, readImg } from "./artist.js";
import { ask } from "/js/dialog.js";

const id = +P.get("id") || 0, A = C.albums.find((a) => a.id === id), ed = !!A, cur = ed ? { ...A } : { cover: "" };
let ids = ed ? C.songs.filter((s) => s.album === id).map((s) => s.id) : [];
$("h").textContent = ed ? "Album Editing" : "Album Upload";
$("name").value = cur.name || ""; $("genre").value = cur.genre || ""; $("desc").value = cur.desc || "";
$("del").hidden = !ed; if (ed) { $("newsong").hidden = false; $("newsong").href = "song-form.html?album=" + id }
const pic = () => $("cv").innerHTML = art(cur);
function list() {
  const rows = ids.map((sid, n) => {
    const s = C.songs.find((x) => x.id === sid);
    return `<tr>
      <td>${n + 1}</td>
      <td><div class="tt">${art(s)}<b>${esc(s.title)}</b></div></td>
      <td>${s.date}</td>
      <td>${fmt(s.dur)}</td>
      <td>
        <a class="ib" href="song-form.html?id=${sid}">✎ Edit</a>
        <button type="button" class="ib" data-rm="${sid}" aria-label="Remove from album">⊘</button>
      </td>
    </tr>`;
  }).join("");

  $("songs").innerHTML = `<table>
    <thead><tr><th>#</th><th>Title</th><th>Date Released</th><th>Time</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;

  $("add").innerHTML = `<option value="">＋ Add a song</option>`
    + C.songs.filter((s) => !ids.includes(s.id))
        .map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join("");
}
$("cv").onclick = () => $("cov").click(); $("cv").onkeydown = (e) => e.key === "Enter" && $("cov").click();
$("cov").onchange = (e) => e.target.files[0] && readImg(e.target.files[0], (d) => { cur.cover = d; pic() });
$("add").onchange = (e) => { if (e.target.value) { ids.push(+e.target.value); list() } };
$("songs").onclick = (e) => { const b = e.target.closest("[data-rm]"); if (b) { ids = ids.filter((x) => x !== +b.dataset.rm); list() } };
$("f").onsubmit = (e) => {
  e.preventDefault();
  Object.assign(cur, { name: $("name").value.trim(), genre: $("genre").value.trim() || "Genre", desc: $("desc").value.trim() });
  let a = A; if (!ed) { a = { id: nid(C.albums), score: 0, date: today() }; C.albums.push(a) }
  Object.assign(a, cur);
  C.songs.forEach((s) => { if (ids.includes(s.id)) s.album = a.id; else if (s.album === a.id) s.album = 0 });
  commit(); location.href = "albums.html";
};
$("del").onclick = async () => { if (await ask("Delete this album? Its songs are kept as singles.", { ok: "Delete", danger: true })) { C.songs.forEach((s) => { if (s.album === id) s.album = 0 }); C.albums = C.albums.filter((a) => a.id !== id); await commit(); location.href = "albums.html" } };
pic(); list();
