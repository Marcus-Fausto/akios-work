/* Edit Albums: grid of albums; click one to edit, or start a new one. */
import { $, C, esc, art } from "./artist.js";

function render() {
  $("pick").innerHTML = `<option value="">Select an album</option>` + C.albums.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  $("grid").innerHTML = C.albums.map((a) => `<a class="card" href="album-form.html?id=${a.id}"><div class="sq">${art(a)}</div><div class="meta"><div><b>${esc(a.name)}</b><small>${esc(a.genre)} - ${a.date}</small></div><div class="sc">✎</div></div></a>`).join("") || '<p class="empty">No albums yet.</p>';
}
$("pick").onchange = (e) => e.target.value && (location.href = "album-form.html?id=" + e.target.value);
render();
