/* Notifications: new listener reviews and replies. Click one to open it in the listener view. */
import { $, esc } from "./artist.js";

const SEEN = "ak.notifSeen";
let feed = [], seenAt = +(localStorage.getItem(SEEN) || 0);

const ago = (iso) => {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago";
  return Math.floor(s / 86400) + " d ago";
};

async function load() {
  try {
    const r = await fetch("/api/artist/reviews", { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const reviews = (await r.json()).reviews;
    feed = [];
    for (const x of reviews) {
      const last = x.replies.length ? x.replies[x.replies.length - 1] : null;
      feed.push({ kind: "review", at: x.createdAt, x, waiting: !last });
      for (const p of x.replies) {
        if (!p.byArtist) feed.push({ kind: "reply", at: p.createdAt, x, p, waiting: p === last });
      }
    }
    feed.sort((a, b) => new Date(b.at) - new Date(a.at));
  } catch (e) {
    $("list").innerHTML = `<p class="empty">Could not load notifications: ${esc(e.message)}</p>`;
    return;
  }
  draw();
}

function draw() {
  const unread = feed.filter((n) => new Date(n.at) > seenAt).length;
  $("readall").textContent = unread ? `Mark all as read (${unread})` : "All caught up";
  $("readall").disabled = !unread;
  if (!feed.length) {
    $("list").innerHTML = `<p class="empty">No notifications yet. They appear here when a listener reviews a song.</p>`;
    return;
  }
  $("list").innerHTML = feed.map((n) => {
    const x = n.x, isNew = new Date(n.at) > seenAt;
    const who = `<b>${esc(n.kind === "review" ? x.username : n.p.username)}</b>`;
    const what = n.kind === "review"
      ? `${who} reviewed <b>${esc(x.songTitle)}</b> <strong>${x.rating}/10</strong>`
      : `${who} replied on their review of <b>${esc(x.songTitle)}</b>`;
    const text = n.kind === "review" ? x.text : n.p.text;
    const snip = text.length > 140 ? text.slice(0, 140) + "…" : text;
    return `<a class="nt${isNew ? " new" : ""}" href="../song.html?id=${x.songId}&tab=reviews#rv-${x.id}">
      <span class="dot"></span>
      <div>
        <div>${what}</div>
        ${snip ? `<p>“${esc(snip)}”</p>` : ""}
        <small>${ago(n.at)}${n.waiting ? ' · <span class="wait">Needs your reply</span>' : ""}</small>
      </div>
    </a>`;
  }).join("");
}

$("readall").onclick = () => {
  seenAt = Date.now();
  localStorage.setItem(SEEN, String(seenAt));
  draw();
};

load();