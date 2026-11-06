/* Artist portal sign-in. Real backend auth: only the seeded artist account gets in. */
const $ = (id) => document.getElementById(id);
$("s1").onsubmit = (e) => { e.preventDefault();
  if (!/^\S+@\S+\.\S+$/.test($("em").value)) { $("e1").textContent = "Enter a valid email address."; return }
  $("e1").textContent = ""; $("s1").hidden = true; $("s2").hidden = false; $("pw").focus() };
$("back").onclick = () => { $("s2").hidden = true; $("s1").hidden = false };
$("eye").onclick = () => { const p = $("pw"); p.type = p.type === "password" ? "text" : "password" };
$("s2").onsubmit = async (e) => { e.preventDefault();
  if (!$("pw").value) { $("e2").textContent = "Enter your password."; return }
  $("e2").textContent = "";
  try {
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: $("em").value.trim(), password: $("pw").value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Log in failed.");
    if (d.user.role !== "ARTIST") throw new Error("This is the artist portal. Listeners can log in on the main site.");
    location.href = "home.html";
  } catch (err) { $("e2").textContent = err.message }
};
document.querySelectorAll(".oauth").forEach((b) => (b.onclick = () => alert(b.dataset.o + " sign-in is not set up. Use your artist email and password.")));
