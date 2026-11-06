/* Listener log in / sign up. Talks to /api/auth/*, then returns you to ?next=. */
const $ = (id) => document.getElementById(id);
const P = new URLSearchParams(location.search);
const EMAIL = /^\S+@\S+\.\S+$/;
let email = "";

/* Where to go after auth: only internal paths (no //, no protocol) to stay safe. */
const next = () => {
  const n = P.get("next") || "";
  return n.startsWith("/") && !n.startsWith("//") && !n.includes("://") ? n : "index.html";
};

/* Already logged in? Then straight back to the site. */
fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()).then((d) => {
  if (d.user) location.replace(next());
});

const busy = (btn, on) => { btn.disabled = on; if (on) btn.dataset.t = btn.textContent, btn.textContent = "…"; else btn.textContent = btn.dataset.t || btn.textContent };
const eye = (inp, btn) => { inp.type = inp.type === "password" ? "text" : "password" };
$("eye").onclick = () => eye($("pw"));
$("seye").onclick = () => eye($("spw"));

/* Keep ?next= when switching between log in and sign up. */
document.querySelectorAll("a.link").forEach((a) => {
  if (!P.get("next")) return;
  const u = new URL(a.href, location.href);
  u.searchParams.set("next", P.get("next"));
  a.href = u.pathname + "?" + u.searchParams.toString();
});

/* Mode from ?mode=signup */
if (P.get("mode") === "signup") {
  $("h").textContent = "Join Akiostic";
  $("sub").textContent = "Create a free listener account to like songs and post reviews.";
  $("fin").hidden = true; $("fs").hidden = false;
  $("sem").focus();
}

/* Step 1: email → password step (login) */
$("fin").onsubmit = (e) => {
  e.preventDefault();
  if (!EMAIL.test($("em").value)) { $("e1").textContent = "Enter a valid email address."; return }
  email = $("em").value.trim(); $("e1").textContent = "";
  $("fin").hidden = true; $("fp").hidden = false; $("pw").focus();
};
$("back").onclick = () => { $("fp").hidden = true; $("fin").hidden = false; $("em").focus() };

/* Step 2: log in */
$("fp").onsubmit = async (e) => {
  e.preventDefault();
  if (!$("pw").value) { $("e2").textContent = "Enter your password."; return }
  $("e2").textContent = ""; busy($("dologin"), true);
  try {
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: $("pw").value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Log in failed.");
    location.href = next();
  } catch (err) { $("e2").textContent = err.message; busy($("dologin"), false) }
};

/* Sign up */
$("fs").onsubmit = async (e) => {
  e.preventDefault();
  const em = $("sem").value.trim(), un = $("un").value.trim(), pw = $("spw").value;
  if (!EMAIL.test(em)) { $("e3").textContent = "Enter a valid email address."; return }
  if (un.length < 2) { $("e3").textContent = "Pick a display name (at least 2 characters)."; return }
  if (pw.length < 8) { $("e3").textContent = "Password must be at least 8 characters."; return }
  $("e3").textContent = ""; busy($("dosign"), true);
  try {
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: em, username: un, password: pw }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Sign up failed.");
    location.href = next();
  } catch (err) { $("e3").textContent = err.message; busy($("dosign"), false) }
};
