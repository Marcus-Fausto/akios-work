/* Artist Domain shared: sign-in guard, content store, header + side panel, helpers, dialog. */
const P=new URLSearchParams(location.search),$=id=>document.getElementById(id),KEY="ak.content";
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
if(!ls("ak.auth"))location.replace("login.html");
let C;try{C=JSON.parse(ls(KEY))}catch(e){}
C=C||{albums:ALBUMS.map(a=>({...a})),songs:SONGS.map(s=>({...s})),news:NEWS.map((n,i)=>({id:i+1,type:n[0],title:n[1],body:n[2]})),site:{}};
const commit=()=>ls(KEY,JSON.stringify(C));
const nid=l=>l.reduce((m,x)=>Math.max(m,x.id),0)+1;
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const num=n=>n.toLocaleString("en-US").replace(/,/g," ");
const art=o=>`<div class="ph">${o&&o.cover?`<img src="${o.cover}" alt="">`:"PLACEHOLDER"}</div>`;
const alb=id=>C.albums.find(a=>a.id===id)||{id:0,name:"Single"};
const today=()=>new Date().toISOString().slice(0,10);
/* resize a chosen image to a small data URL so it fits in browser storage */
const readImg=(file,cb)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),s=Math.min(1,500/Math.max(i.width,i.height));c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);cb(c.toDataURL("image/jpeg",.8))};i.src=r.result};r.readAsDataURL(file)};
/* small reusable edit dialog */
function ask(title,fields,onSave,onDel){
  let d=$("dlg");if(!d){document.body.insertAdjacentHTML("beforeend",'<dialog id="dlg"><form method="dialog" id="df"></form></dialog>');d=$("dlg")}
  $("df").innerHTML=`<h3>${title}</h3>`+fields.map(f=>`<label>${f.label}${f.type==="select"?`<select name="${f.k}">${f.opts.map(o=>`<option ${o===f.value?"selected":""}>${o}</option>`).join("")}</select>`:f.type==="text"?`<input name="${f.k}" value="${esc(f.value)}">`:`<textarea name="${f.k}" rows="${f.rows||5}">${esc(f.value)}</textarea>`}</label>`).join("")+`<div class="dbtn"><button type="button" id="dc">Cancel</button>${onDel?'<button type="button" id="dd" class="danger">Delete</button>':""}<button class="primary">Save</button></div>`;
  $("dc").onclick=()=>d.close();if(onDel)$("dd").onclick=()=>{d.close();onDel()};
  $("df").onsubmit=()=>{const v=Object.fromEntries(new FormData($("df")));d.close();onSave(v)};
  d.showModal();
}
/* shell */
const page=document.body.dataset.page,hash=location.hash.slice(1);
const here={"album-form":"albums","song-form":"songs"}[page]||(page==="home"&&hash?hash:page);
const NAV=[["account.html","account","◔","Account & Settings"],["home.html","home","⌂","Home"],["albums.html","albums","▤","Edit Albums"],["songs.html","songs","♫","Edit Songs"],0,["home.html#favorites","favorites","♡","Favorites"],["home.html#announcements","announcements","📢","Announcements"],["home.html#news","news","▦","News"],["home.html#about","about","ⓘ","About"]];
document.body.insertAdjacentHTML("afterbegin",`<header><a class="brand" href="home.html"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#111"/><ellipse cx="22" cy="27" rx="12" ry="10" fill="#fff" opacity=".9"/><circle cx="18" cy="26" r="2.4" fill="#111"/><circle cx="26" cy="26" r="2.4" fill="#111"/><path d="M12 14l5 5M30 12l-3 6" stroke="#fff" stroke-width="2"/></svg>AKIOSTIC</a>
<form class="search" action="songs.html"><input name="q" type="search" placeholder="Search your songs" aria-label="Search"><button aria-label="Search">🔍</button></form><button id="menu" aria-label="Menu">☰</button></header>
<nav aria-label="Main">${NAV.map(n=>n?`<a href="${n[0]}" class="${n[1]===here?"on":""}"><i>${n[2]}</i>${n[3]}</a>`:"<hr>").join("")}</nav>`);
const pref=ls("ak.anav");document.body.classList.toggle("nav-open",pref?pref==="1":innerWidth>860);
$("menu").onclick=()=>ls("ak.anav",document.body.classList.toggle("nav-open")?"1":"0");
