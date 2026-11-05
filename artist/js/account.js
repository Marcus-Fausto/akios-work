/* Account & Settings. DEMO ONLY: password change is validated but nothing is stored. */
$("em").value=ls("ak.auth")||"";$("ap").value=ls("ak.apple")||"";$("lang").value=ls("ak.lang")||"English";
$("ap").onchange=()=>ls("ak.apple",$("ap").value);
$("lang").onchange=()=>ls("ak.lang",$("lang").value);
$("chg").onclick=()=>{const m=$("pmsg");
  if(!$("cp").value)return m.textContent="Enter your current password.";
  if($("np").value.length<8)return m.textContent="New password must be at least 8 characters.";
  if($("np").value!==$("cf").value)return m.textContent="New passwords don't match.";
  m.textContent="Password updated (demo: nothing was stored).";$("cp").value=$("np").value=$("cf").value=""};
$("out").onclick=()=>{ls("ak.auth",null);location.href="login.html"};
