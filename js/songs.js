/* All Songs page. ?view=favorites shows liked songs, ?q=text filters. */
const fav=P.get("view")==="favorites",term=(P.get("q")||"").toLowerCase();
const items=()=>(fav?S.liked.map(song).filter(Boolean):SONGS).filter(s=>(s.title+album(s.album).name).toLowerCase().includes(term));
const ctx=items;
$("title").textContent=fav?"Favorites":"All Songs";
if(term)document.querySelector(".search input").value=P.get("q");
function render(){$("list").innerHTML=items().length?rows(items()):`<p class="empty">${fav?"No favorites yet. Tap ♡ in the player to add one.":"No songs match your search."}</p>`}
render();
