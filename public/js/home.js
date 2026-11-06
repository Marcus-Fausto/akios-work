/* Home page: fills Newest, Discover, Favorites, Announcements, News. */
import { $, art, card, sortAlbums, tools, album, likes, fmt, num, NEWS, SONGS, ALBUMS, SITE } from "./app.js";

function render() {
  const ls = SONGS[SONGS.length - 1], la = ALBUMS[ALBUMS.length - 1], t3 = [...SONGS].sort((a, b) => likes(b) - likes(a)).slice(0, 3);
  $("ls").innerHTML = `<button class="mini" data-s="${ls.id}">${art(ls)}<span><b>${ls.title}</b><small>Song • ${album(ls.album).name}</small></span><span class="go">▶</span></button>`;
  $("la").innerHTML = `<a class="mini" href="album.html?id=${la.id}">${art(la)}<span><b>${la.name}</b><small>Album • ${la.date}</small></span></a>`;
  $("tools").innerHTML = tools(); $("grid").innerHTML = sortAlbums().map(card).join("");
  $("top3").innerHTML = t3.map((s, n) => `<div class="t3"><b>Top ${n + 1}</b><button class="mini" data-s="${s.id}">${art(s)}<span><b>${s.title}</b><small>${fmt(s.dur)} • ${album(s.album).name}</small></span><span class="go" style="font-size:.8rem">♥ ${num(likes(s))} likes</span></button></div>`).join("");
  const an = NEWS.filter((n) => n[0] === "Announcement").pop() || ["", "No announcements yet", ""];
  $("ann").innerHTML = `<h3>${an[1]}</h3><p>${an[2]}</p>`;
  $("newslist").innerHTML = NEWS.filter((n) => n[0] !== "Announcement").slice(-2).map((n) => `<div class="news"><h3>${n[1]}</h3><p>${n[2]}</p></div>`).join("");
}
window.render = render;
/* Site copy (About/Bio/Connect/Contact) from the backend, falling back to the page's own text. */
if (SITE) {
  [["about", "t-about"], ["bio", "t-bio"], ["contact", "t-contact"]].forEach(([k, id]) => SITE[k] && ($(id).textContent = SITE[k]));
  SITE.connect && ($("t-connect").innerHTML = SITE.connect.split("\n").filter(Boolean).map((l) => `<span>● ${l.replace(/[&<]/g, (c) => (c === "&" ? "&amp;" : "&lt;"))}</span>`).join(""));
}
render();
if (location.hash && $(location.hash.slice(1))) $(location.hash.slice(1)).scrollIntoView();
