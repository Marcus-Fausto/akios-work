/* Song page: ?id= picks the song, ?tab=reviews opens Reviews. */
const T=song(+P.get("id"))||SONGS[0],AL=album(T.album),tab=P.get("tab")==="reviews"?"reviews":"lyrics";
const ctx=()=>SONGS.filter(s=>s.album===AL.id);
document.title=T.title+" – Akiostic";
const esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function render(){
  $("side").innerHTML=`${art(AL)}<h3>${AL.name}</h3>`+ctx().map(x=>`<a href="song.html?id=${x.id}&tab=${tab}" class="${x.id===T.id?"on":""}"><span>${x.title}</span><span>${fmt(x.dur)}</span></a>`).join("");
  $("tabs").innerHTML=["lyrics","reviews"].map(k=>`<a href="song.html?id=${T.id}&tab=${k}" class="${k===tab?"on":""}">${k[0].toUpperCase()+k.slice(1)}</a>`).join("");
  if(tab==="lyrics"){$("body").innerHTML=`<div class="body"><pre>${esc(T.lyrics).replace(/\[(.*?)\]/g,"<b>[$1]</b>")}</pre></div>`;return}
  const r=S.reviews[T.id]||[];
  $("body").innerHTML=`<div class="body rev"><b style="margin:0">Rate this song</b><select id="rs">${[10,9,8,7,6,5,4,3,2,1].map(n=>`<option>${n}</option>`).join("")}</select><textarea id="rt" rows="3" placeholder="Write a short review"></textarea><button class="btn" id="rsub">Post review</button>${r.map(x=>`<div class="rv"><strong>${x.n}/10</strong> ${esc(x.t)}</div>`).join("")||'<p class="empty">No reviews yet. Be the first.</p>'}</div>`;
  $("rsub").onclick=()=>{(S.reviews[T.id]=S.reviews[T.id]||[]).unshift({n:$("rs").value,t:$("rt").value||"(no comment)"});save();render()};
}
render();
