/* Album detail page: reads ?id= from the URL. */
const A=ALBUMS.find(a=>a.id===+P.get("id"))||ALBUMS[0],L=SONGS.filter(s=>s.album===A.id);
const ctx=()=>L;
document.title=A.name+" – Akiostic";
function render(){
  const mins=Math.round(L.reduce((x,s)=>x+s.dur,0)/60);
  $("head").innerHTML=`${art(A)}<div><h1>${A.name}</h1><p class="mute">${A.desc}</p><p class="stats">${num(L.reduce((x,s)=>x+likes(s),0))} likes • ${L.length} songs, ${mins} minutes</p></div>`;
  $("list").innerHTML=rows(L);
}
render();
