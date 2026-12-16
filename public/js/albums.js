/* Albums page: Top 3 plus sortable grid. */
import { $, art, card, sortAlbums, tools, ALBUMS } from "./app.js";

function render() {
  const top = [...ALBUMS].sort((a, b) => b.score - a.score).slice(0, 3);
  $("topt").textContent = top.length >= 3 ? "Top 3 Albums" : "Top Albums";
  $("rank").innerHTML = top.map((a, n) => `<div><b>${n + 1}</b>${card(a)}</div>`).join("");
  $("tools").innerHTML = tools(); $("grid").innerHTML = sortAlbums().map(card).join("");
}

window.render = render;
render();
