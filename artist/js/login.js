/* Artist login. DEMO ONLY: no real authentication. Replace with Supabase/Firebase Auth etc. */
const $=id=>document.getElementById(id),ls=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
$("s1").onsubmit=e=>{e.preventDefault();
  if(!/^\S+@\S+\.\S+$/.test($("em").value)){$("e1").textContent="Enter a valid email address.";return}
  $("e1").textContent="";$("s1").hidden=true;$("s2").hidden=false;$("pw").focus()};
$("back").onclick=()=>{$("s2").hidden=true;$("s1").hidden=false};
$("eye").onclick=()=>{const p=$("pw");p.type=p.type==="password"?"text":"password"};
$("s2").onsubmit=e=>{e.preventDefault();
  if(!$("pw").value){$("e2").textContent="Enter your password.";return}
  ls("ak.auth",$("em").value);location.href="home.html"};
document.querySelectorAll(".oauth").forEach(b=>b.onclick=()=>alert(b.dataset.o+" sign-in needs a real auth provider. It is not connected in this demo."));
