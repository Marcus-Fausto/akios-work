/* Account & Settings. Password change goes to the backend; display prefs stay local. */
import { $, ls, ME } from "./artist.js";

$("em").value = ME.email; $("ap").value = ls("ak.apple") || ""; $("lang").value = ls("ak.lang") || "English";
$("ap").onchange = () => ls("ak.apple", $("ap").value);
$("lang").onchange = () => ls("ak.lang", $("lang").value);
$("chg").onclick = async () => { const m = $("pmsg");
  if (!$("cp").value) return (m.textContent = "Enter your current password.");
  if ($("np").value.length < 8) return (m.textContent = "New password must be at least 8 characters.");
  if ($("np").value !== $("cf").value) return (m.textContent = "New passwords don't match.");
  try {
    const r = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: $("cp").value, next: $("np").value }) });
    const d = await r.json();
    if (!r.ok) return (m.textContent = d.error || "Could not change the password.");
    m.textContent = "Password updated."; $("cp").value = $("np").value = $("cf").value = "";
  } catch (e) { m.textContent = "Could not reach the backend." }
};
$("out").onclick = async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "login.html" };
