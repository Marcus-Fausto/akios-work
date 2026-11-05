/* Albums page: Top 3 plus sortable grid. */
function render(){
  $("rank").innerHTML=[...ALBUMS].sort((a,b)=>b.score-a.score).slice(0,3).map((a,n)=>`<div><b>${n+1}</b>${card(a)}</div>`).join("");
  $("tools").innerHTML=tools();$("grid").innerHTML=sortAlbums().map(card).join("");
}
render();
