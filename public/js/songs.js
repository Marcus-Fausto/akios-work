/* All Songs page. ?view=favorites shows liked songs, ?q=text filters. */
import { $, P, S, rows, song, album, SONGS, me, loginNext } from "./app.js";

const fav = P.get("view") === "favorites", term = (P.get("q") || "").toLowerCase();
const items = () => (fav ? S.liked.map(song).filter(Boolean) : SONGS).filter((s) => (s.title + album(s.album).name).toLowerCase().includes(term));
const ctx = items;
window.ctx = ctx;
$("title").textContent = fav ? "Liked Songs" : "All Songs";
if (term) document.querySelector(".search input").value = P.get("q");
function render() {
  $("list").innerHTML = items().length ? rows(items()) : `<p class="empty">${fav ? (me ? "No liked songs yet. Tap ♡ in the player to add one." : `No liked songs yet. <a href="${loginNext()}">Log in</a> to keep liked songs, then tap ♡ in the player.`) : "No songs match your search."}</p>`;
}
window.render = render;
render();
