/* Artist Home: shortcuts to upload, newest upload, favorites, and editable announcements, news and About blocks. */
import { $, C, commit, nid, esc, fmt, num, art, alb, ask, hash } from "./artist.js";

const DEF = { about: "Akiostic is a personal music website created for the anonymous artist AKIO. It provides a space for listeners to discover AKIO's songs and albums, listen to music, explore lyrics, learn about the artist, and stay updated on new releases and announcements.", bio: "AKIO, debuted at 2026, an anonymous artist creating music freely and without limits. Each song is a reflection of ideas, emotions, and moments turned into sound, with no fixed genre or label.", contact: "For inquiries, collaborations, or other messages, you can reach AKIO at: akiomusic@gmail.com", connect: "YouTube: AKIO\nFacebook: AKIO\nSpotify: AKIO\nTikTok: akio_music\nX: AKIO_music\nInstagram: akio_music" };
const site = (k) => (C.site && C.site[k]) || DEF[k];
const by = (l, f) => [...l].sort((a, b) => f(b) - f(a));
function render() {
  const ls_ = by(C.songs, (s) => s.id)[0], la = by(C.albums, (a) => a.id)[0], t3 = by(C.songs, (s) => s.likes || 0).slice(0, 3);
  const AN = C.news.filter((n) => n.type === "Announcement").slice(-1), NW = C.news.filter((n) => n.type !== "Announcement").slice(-2);
  const post = (p) => `<div class="news"><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p><button class="edit" data-e="post" data-id="${p.id}">✎ Edit</button></div>`;
  const blk = (k, t) => `<div class="blk">${esc(t || site(k))}<button class="edit" data-e="${k}">✎ Edit</button></div>`;
  $("app").innerHTML = `<div class="top"><div class="who"><h2>Who is AKIO?</h2><div class="ph pic"><img src="/images/akio.png" alt="AKIO"></div><p class="cap">An anonymous artist creating music freely and without limits.</p>
  <h2 class="gap">Newest Upload</h2><b>Latest Song</b>${ls_ ? `<a class="mini" href="song-form.html?id=${ls_.id}">${art(ls_)}<span><b>${esc(ls_.title)}</b><small>Song • ${esc(alb(ls_.album).name)}</small></span></a>` : ""}
  <b>Latest Album</b>${la ? `<a class="mini" href="album-form.html?id=${la.id}">${art(la)}<span><b>${esc(la.name)}</b><small>Album • ${la.date}</small></span></a>` : ""}</div>
  <div class="up">
    <div class="upi">
      <h2>Upload Album</h2>
        <a class="tile" href="album-form.html">
          <div class="ph pic"><img src="/images/add_album.png" alt="New album"></div>
          <span>New album</span>
        </a>
    </div>
    <div class="upi">
      <h2>Upload Songs</h2>
        <a class="tile" href="song-form.html">
          <div class="ph sq"><img src="/images/add_song.png" alt="New song"></div>
          <span>New song</span>
        </a>
      </div>
    </div>
  </div>
  <section class="sec" id="favorites"><h2>Favorites</h2>${t3.map((s, n) => `<div class="t3"><b>Top ${n + 1}</b><a class="mini" href="song-form.html?id=${s.id}">${art(s)}<span><b>${esc(s.title)}</b><small>${fmt(s.dur)} • ${esc(alb(s.album).name)}</small></span><span class="go">♥ ${num(s.likes || 0)} likes</span></a></div>`).join("")}</section>
  <section class="sec cols" id="announcements"><div><div class="head2"><h2>Announcements</h2><button class="edit" data-e="new" data-type="Announcement">＋ Post</button></div>${AN.map(post).join("") || '<p class="empty">No announcements yet.</p>'}</div>
  <div id="news"><div class="head2"><h2>News</h2><button class="edit" data-e="new" data-type="News">＋ Post</button></div><div class="cols2">${NW.map(post).join("") || '<p class="empty">No news yet.</p>'}</div></div></section>
  <section class="sec about" id="about"><h2>About</h2>${blk("about")}<h3>About the Artist</h3><div class="ph pic artist"><img src="/images/akio.png" alt="AKIO"></div><p class="aname"><b>AKIO</b></p>${blk("bio")}<h3>Connect</h3>${blk("connect")}<h3>Contact</h3>${blk("contact")}</section>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-e]"); if (!b) return; const k = b.dataset.e;
  if (["about", "bio", "contact", "connect"].includes(k)) return ask("Edit", [{ k: "v", label: k === "connect" ? "One link per line" : "", type: "area", value: site(k), rows: k === "connect" ? 7 : 5 }], (v) => { C.site = C.site || {}; C.site[k] = v.v; commit(); render() });
  const p = k === "post" ? C.news.find((n) => n.id === +b.dataset.id) : null;
  ask(p ? "Edit post" : "New post", [{ k: "type", label: "Type", type: "select", opts: ["Announcement", "News"], value: p ? p.type : b.dataset.type }, { k: "title", label: "Title", type: "text", value: p && p.title }, { k: "body", label: "Text", type: "area", value: p && p.body }],
    (v) => { p ? Object.assign(p, v) : C.news.push({ id: nid(C.news), ...v }); commit(); render() },
    p && (() => { C.news = C.news.filter((n) => n !== p); commit(); render() }));
});
render();
if (hash && $(hash)) $(hash).scrollIntoView();
