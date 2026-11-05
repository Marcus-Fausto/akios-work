/* Content. Replace with your API/CMS. Add `cover` (image URL) to albums/songs and `src` (audio URL) to songs. */
const ALBUMS=[1,2,3,4,5,6].map(n=>({id:n,name:"Album "+n,genre:"Genre",date:`2026-0${n}-15`,score:[9,8,7,8,6,9][n-1],desc:"Album description goes here."}));
const LYRICS="[VERSE 1]\nLyrics for this song go here.\nOne line per row.\n\n[CHORUS]\nThe chorus goes here.\n\n[VERSE 2]\nMore lyrics go here.";
const SONGS=[];
ALBUMS.forEach(a=>{for(let k=1;k<=3;k++){const id=SONGS.length+1;SONGS.push({id,album:a.id,title:"Song Name "+id,date:a.date,likes:Math.round(900000/id*(k+1)),dur:150+(id*23)%110,lyrics:LYRICS})}});
const NEWS=[["Announcement","New album drops soon","Write your announcement here."],["News","Studio update","Write a news post here."],["News","Behind the song","Write another news post here."]];

/* Content saved from the Artist Domain (browser demo storage) replaces the sample data above. */
try{const C=JSON.parse(localStorage.getItem("ak.content")||"null");if(C){
  const san=o=>{for(const k in o)if(typeof o[k]==="string"&&k!=="lyrics")o[k]=o[k].replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));return o};
  ALBUMS.splice(0,ALBUMS.length,...C.albums.map(a=>san({...a})));
  SONGS.splice(0,SONGS.length,...C.songs.map(s=>san({...s})));
  NEWS.splice(0,NEWS.length,...C.news.map(n=>[n.type,san({t:n.title}).t,san({t:n.body}).t]));
}}catch(e){}
