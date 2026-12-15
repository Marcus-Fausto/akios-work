/* Song Upload / Song Editing (?id= to edit, ?album= to preselect an album). */
import { $, P, C, commit, nid, today, esc, art, readImg } from "./artist.js";
import { ask } from "/js/dialog.js";

const id = +P.get("id") || 0, S0 = C.songs.find((s) => s.id === id), ed = !!S0, cur = ed ? { ...S0 } : { cover: "", album: +P.get("album") || 0, dur: 180, likes: 0 };
$("h").textContent = ed ? "Song Editing" : "Song Upload";
$("name").value = cur.title || ""; $("genre").value = cur.genre || ""; $("desc").value = cur.desc || ""; $("lyrics").value = cur.lyrics || ""; $("fn").textContent = cur.fileName || ""; $("del").hidden = !ed;
$("src").value = cur.src || "";
$("album").innerHTML = `<option value="0">Single (no album)</option>` + C.albums.map((a) => `<option value="${a.id}" ${a.id === cur.album ? "selected" : ""}>${esc(a.name)}</option>`).join("");
const pic = () => $("cv").innerHTML = art(cur);
$("cv").onclick = () => $("cov").click(); $("cv").onkeydown = (e) => e.key === "Enter" && $("cov").click();
$("cov").onchange = (e) => e.target.files[0] && readImg(e.target.files[0], (d) => { cur.cover = d; pic() });
$("file").onchange = (e) => { const f = e.target.files[0]; if (!f) return; cur.fileName = f.name; $("fn").textContent = " " + f.name;
  const au = new Audio(URL.createObjectURL(f)); au.onloadedmetadata = () => { cur.dur = Math.round(au.duration) || cur.dur } };
$("src").onchange = () => { const v = $("src").value.trim(); cur.src = v; if (v) { const au = new Audio(v); au.onloadedmetadata = () => { cur.dur = Math.round(au.duration) || cur.dur } } };
$("f").onsubmit = (e) => {
  e.preventDefault();
  let s = S0; if (!ed) { s = { id: nid(C.songs), date: today() }; C.songs.push(s) }
  Object.assign(s, cur, { title: $("name").value.trim(), genre: $("genre").value.trim(), desc: $("desc").value.trim(), album: +$("album").value, lyrics: $("lyrics").value, src: $("src").value.trim() });
  commit(); location.href = "songs.html";
};
$("del").onclick = async () => { if (await ask("Delete this song? Its likes and reviews go with it.", { ok: "Delete", danger: true })) { C.songs = C.songs.filter((s) => s.id !== id); await commit(); location.href = "songs.html" } };
pic();
