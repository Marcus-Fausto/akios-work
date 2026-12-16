/* Song page: ?id= picks the song, ?tab=reviews opens Reviews. Reviews live on the backend. */
import { $, P, art, fmt, album, esc, me, loginNext, SONGS } from "./app.js";
import { ask } from "/js/dialog.js";

const T = SONGS.find((s) => s.id === +P.get("id")) || SONGS[0], AL = album(T.album), tab = P.get("tab") === "reviews" ? "reviews" : "lyrics";
const ctx = () => SONGS.filter((s) => s.album === AL.id);
window.ctx = ctx;
document.title = T.title + " – Akiostic";
const when = (iso) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

function shell() {
  $("side").innerHTML = `${art(AL)}<h3>${AL.name}</h3>` + ctx().map((x) => `<a href="song.html?id=${x.id}&tab=${tab}" data-play="${x.id}" class="${x.id === T.id ? "on" : ""}"><span>${x.title}</span><span>${fmt(x.dur)}</span></a>`).join("");
  $("tabs").innerHTML = ["lyrics", "reviews"].map((k) => `<a href="song.html?id=${T.id}&tab=${k}" class="${k === tab ? "on" : ""}">${k[0].toUpperCase() + k.slice(1)}</a>`).join("");
  $("side").onclick = (e) => { const a = e.target.closest("a[data-play]"); if (a && window.startSong) window.startSong(+a.dataset.play); };
}

function lyricsTab() {
  $("body").innerHTML = `<div class="body"><pre>${esc(T.lyrics).replace(/\[(.*?)\]/g, "<b>[$1]</b>")}</pre></div>`;
}

function reviewForm(own) {
  if (isArtist) return `<p class="empty">You're viewing this page as AKIO. Reply to listeners below.</p>`;
  if (!me) return `<p class="empty">Want to rate this song? <a href="${loginNext()}">Log in or create a listener account</a> to post a review.</p>`;
  return `<b style="margin:0">${own ? "Update your review" : "Rate this song"}</b>
  <select id="rs">${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `<option ${own && own.rating === n ? "selected" : ""}>${n}</option>`).join("")}</select>
  <textarea id="rt" rows="3" placeholder="Write a short review">${own ? esc(own.text) : ""}</textarea>
  <div class="revbtns"><button class="btn" id="rsub">${own ? "Update review" : "Post review"}</button>${own ? '<button class="btn del" id="rdel">Delete</button>' : ""}</div>
  <p class="msg" id="rmsg" role="status"></p>`;
}

const isArtist = !!me && me.role === "ARTIST";
const thread = (x) => (x.replies || []).map((p) => `<div class="rrep${p.byArtist ? " art" : ""}"><div class="rvh"><b>${p.byArtist ? "AKIO" : esc(p.username)}</b><small class="when">${when(p.createdAt)}</small>${isArtist ? `<button class="rx" data-rx="${p.id}" data-rv="${x.id}" aria-label="Delete reply">✕</button>` : ""}</div><p>${esc(p.text)}</p></div>`).join("");
const replyBox = (x) => `<div class="rbox"><textarea rows="2" maxlength="1000" placeholder="${isArtist ? "Reply as AKIO" : "Reply to AKIO"}" data-rt="${x.id}"></textarea><button class="btn" data-rr="${x.id}">Reply</button><small class="msg" data-rm="${x.id}"></small></div>`;

async function reviewsTab() {
  $("body").innerHTML = `<div class="body rev">Loading reviews…</div>`;
  let d;
  try {
    d = await fetch(`/api/songs/${T.id}/reviews`, { cache: "no-store" }).then((r) => r.json());
  } catch (e) {
    $("body").innerHTML = `<div class="body rev"><p class="empty">Could not load reviews. Is the server up?</p></div>`; return;
  }
  const own = d.reviews.find((x) => x.mine) || null;
  $("body").innerHTML = `<div class="body rev">
    <p class="avg">${d.count ? `Listener rating <b>${d.avg}/10</b> · ${d.count} review${d.count === 1 ? "" : "s"}` : "No listener ratings yet"}</p>
    ${reviewForm(own)}
    ${d.reviews.map((x) => `<div class="rv" id="rv-${x.id}"><div class="rvh"><strong>${x.rating}/10</strong> <b>${esc(x.username)}</b>${x.mine ? ' <small class="you">you</small>' : ""}<small class="when">${when(x.createdAt)}</small></div>${x.text ? `<p>${esc(x.text)}</p>` : '<p class="mute">(no comment)</p>'}${thread(x)}${isArtist || (x.mine && (x.replies || []).some((p) => p.byArtist)) ? replyBox(x) : ""}</div>`).join("") || '<p class="empty">No reviews yet. Be the first.</p>'}
    </div>`;
  const hit = location.hash.startsWith("#rv-") && document.getElementById(location.hash.slice(1));
  if (hit) { hit.scrollIntoView({ block: "center" }); hit.classList.add("hl"); }
  if (!me) return;
  $("body").onclick = async (e) => {
    const x = e.target.closest("[data-rx]");
    if (x) {
      if (!(await ask("Delete this reply?", { ok: "Delete", danger: true }))) return;
      const r = await fetch(`/api/reviews/${x.dataset.rv}/reply?replyId=${x.dataset.rx}`, { method: "DELETE" });
      if (r.ok) reviewsTab();
      return;
    }
    const b = e.target.closest("[data-rr]");
    if (!b) return;
    const id = b.dataset.rr, ta = document.querySelector(`[data-rt="${id}"]`), msg = document.querySelector(`[data-rm="${id}"]`);
    try {
      const r = await fetch(`/api/reviews/${id}/reply`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: ta.value }) });
      const res = await r.json();
      if (!r.ok) throw new Error(res.error || "Could not send the reply.");
      reviewsTab();
    } catch (err) { msg.textContent = err.message; }
  };
  const sub = $("rsub");
  if (sub) sub.onclick = async () => {
    $("rmsg").textContent = "";
    try {
      const r = await fetch(`/api/songs/${T.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: +$("rs").value, text: $("rt").value }),
      });
      const res = await r.json();
      if (!r.ok) throw new Error(res.error || "Could not post the review.");
      reviewsTab();
    } catch (e) { $("rmsg").textContent = e.message }
  };
  const del = $("rdel");
  if (del && own) del.onclick = async () => {
    if (!(await ask("Delete your review?", { ok: "Delete", danger: true }))) return;
    const r = await fetch(`/api/reviews/${own.id}`, { method: "DELETE" });
    if (r.ok) reviewsTab(); else $("rmsg").textContent = "Could not delete the review.";
  };
}

async function render() {
  shell();
  if (tab === "lyrics") return lyricsTab();
  await reviewsTab();
}
window.render = () => { tab === "lyrics" ? render() : reviewsTab() };
render();
