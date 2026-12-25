/* Flurry's pixel sprite engine (shared with FUTURE_PE_01) */
const PAL = {k:'#2e1d3a',w:'#ffffff',c:'#fff6ea',p:'#ff9cc2',r:'#e0477f',b:'#8b5a3c',d:'#5c3a28',
  y:'#ffe066',o:'#ff9f43',m:'#7ee0b5',s:'#bfe6ff',g:'#b9a9c9',l:'#d9a066',v:'#b57edc',n:'#8fd16a',u:'#5b3a6e'};

const S = {
 flurry:[
  ".......kk.......",
  "......krrk......",
  "......krwk......",
  "....kkkkkkkk....",
  "..kkcccccccckk..",
  ".kcwwccccccccck.",
  "kcwcccccccccccck",
  "kcccckcccckcccck",
  "kcccckcccckcccck",
  "kcppccckkcccppck",
  "kcccccccccccccck",
  ".kcccccccccccck.",
  "..kkccckkccckk..",
  "....kkk..kkk...."],
 cake:[
  ".......yy.......",
  "......yooy......",
  ".......ww.......",
  ".......ww.......",
  "..kkkkkkkkkkkk..",
  ".kwwwwwwwwwwwwk.",
  ".kwrwwwrwwwrwwk.",
  ".kppppppppppppk.",
  ".kpwpppwpppwppk.",
  ".kbbbbbbbbbbbbk.",
  ".kbbbbbbbbbbbbk.",
  ".kppppppppppppk.",
  ".kbbbbbbbbbbbbk.",
  ".kbbbbbbbbbbbbk.",
  "kkkkkkkkkkkkkkkk",
  ".gggggggggggggg."],
 bento:[
  "................",
  ".......rr.......",
  "....kkkkkkkk....",
  "...kppppppppk...",
  "...kpwppwppwk...",
  "...kppppppppk...",
  "...kllllllllk...",
  "...kllllllllk...",
  "..kkkkkkkkkkkk..",
  "..kooooooooook..",
  "..koyyyyyyyyok..",
  "..kooooooooook..",
  "..kooooooooook..",
  "..kkkkkkkkkkkk.."],
 wedding:[
  ".......rr.......",
  "......kkkk......",
  "......kwwk......",
  "......kwpk......",
  "....kkkkkkkk....",
  "....kwwwwwwk....",
  "....kwpwwpwk....",
  "..kkkkkkkkkkkk..",
  "..kwwwwwwwwwwk..",
  "..kwpwwpwwpwwk..",
  "..kwwwwwwwwwwk..",
  "kkkkkkkkkkkkkkkk",
  "kwwwwwwwwwwwwwwk",
  "kwpwwwpwwwpwwwpk",
  "kwwwwwwwwwwwwwwk",
  "kkkkkkkkkkkkkkkk"],
 cupcake:[
  "................",
  ".......r........",
  "......kkk.......",
  "....kkppppkk....",
  "...kppwppppppk..",
  "..kppppppwpppppk",
  "..kpppppppppppk.",
  "..kkkkkkkkkkkkk.",
  "...kmkmkmkmkmk..",
  "...kmkmkmkmkmk..",
  "....kmkmkmkmk...",
  "....kkkkkkkkk..."],
 slice:[
  "..............k.",
  "............kkrk",
  "..........kkcccc".slice(0,15)+"k",
  "........kkcccccc".slice(0,15)+"k",
  "......kkcccccccc".slice(0,15)+"k",
  "....kkcccccccccc".slice(0,15)+"k",
  "..kkcccccccccccc".slice(0,15)+"k",
  "kkllllllllllllk.",
  "kkkkkkkkkkkkkkk."],
 brownie:[
  "................",
  "......kkkk......",
  ".....kwwwwk.....",
  "....kwwwwwwk....",
  "....kkkkkkkk....",
  "..kkkkkkkkkkkk..",
  ".kddddddddddddk.",
  ".kdbdddbddddbdk.",
  ".kddddddddddddk.",
  ".kdddbddddbdddk.",
  ".kddddddddddddk.",
  "..kkkkkkkkkkkk.."],
 cookie:[
  ".....kkkkkk.....",
  "...kkllllllkk...",
  "..kllldllllllk..",
  "..kllllllldllk..",
  ".klldllllllllllk".slice(0,15)+".",
  ".kllllldllllllk.",
  ".klllllllllldlk.",
  "..klldlllllllk..",
  "..kllllllldllk..",
  "...kkllllllkk...",
  ".....kkkkkk....."],
 shake:[
  "..........r.....",
  ".........r......",
  "....kkkkrkkk....",
  "...kwwwwrwwwk...",
  "...kwwwwwwwwk...",
  "...kkkkkkkkkk...",
  "....kppppppk....",
  "....kppppppk....",
  "....kpwppppk....",
  ".....kppppk.....",
  ".....kppppk.....",
  "......kkkk......"],
 coffee:[
  "....s..s........",
  ".....s..s.......",
  "..kkkkkkkkkk....",
  "..kwwwwwwwwkkk..",
  "..kwwbbwwwwk.k..",
  "..kwwwwwwwwkkk..",
  "..kwwwwwwwwk....",
  "...kwwwwwwk.....",
  "kkkkkkkkkkkkkk.."],
 fries:[
  "....y..y..y.....",
  "....yy.yy.yy....",
  "...yyyyyyyyyy...",
  "..kkkkkkkkkkkk..",
  "..krrrrrrrrrrk..",
  "..krrwwrrwwrrk..",
  "...krrrrrrrrk...",
  "...krrrrrrrrk...",
  "....kkkkkkkk...."],
 pancake:[
  ".......yy.......",
  "...kkkkkkkkkk...",
  "..kldllllldllk..",
  "..kkkkkkkkkkkk..",
  "..kllllllllllk..",
  "..kkkkkkkkkkkk..",
  "..kllllllllllk..",
  "..kkkkkkkkkkkk..",
  ".gggggggggggggg."],
 gift:[
  "....rr....rr....",
  ".....rr..rr.....",
  "..kkkkkrrkkkkk..",
  "..kmmmmrrmmmmk..",
  "..kkkkkrrkkkkk..",
  "...kmmmrrmmmk...",
  "...kmmmrrmmmk...",
  "...kmmmrrmmmk...",
  "...kkkkkkkkkk..."],
 sandwich:[
  "................",
  "...kkkkkkkkkk...",
  "..kllllllllllk..",
  "..knnnnnnnnnnk..",
  "..kyyyyyyyyyyk..",
  "..krrrrrrrrrrk..",
  "..kllllllllllk..",
  "...kkkkkkkkkk..."],
 heart:[".kk.kk.","krrkrrk","krwrrrk","krrrrrk",".krrrk.","..krk..","...k..."],
 coin:["..kkkk..",".kyyyyk.","kyywyyyk","kyywyyok","kyyyyyok","kyyyyyok",".kooook.","..kkkk.."],
 moon:["..kkk...",".kyyk...","kyyk....","kyyk....","kyyk....","kyyyk..k",".kyyykkk","..kkkk.."],
 moonbig:[
  ".....kkkk.......",
  "...kkyyyk.......",
  "..kyyyyk......y.",
  ".kyyyyk.........",
  ".kyyyk.....y....",
  "kyyyyk..........",
  "kyyyyk..........",
  "kyyyyyk.......kk",
  "kyyyyyyk....kkyk",
  ".kyyyyyykkkkyyk.",
  ".kyyyyyyyyyyyyk.",
  "..kkyyyyyyyykk..",
  "....kkkkkkkk...."],
 chat:[
  "..kkkkkkkkkkkk..",
  ".kmmmmmmmmmmmmk.",
  "kmmmmmmmmmmmmmmk",
  "kmmwwmmwwmmwwmmk",
  "kmmwwmmwwmmwwmmk",
  "kmmmmmmmmmmmmmmk",
  ".kmmmmmmmmmmmmk.",
  "..kkkmmkkkkkkk..",
  "....kmk.........",
  "....kk.........."],
 pin:["..kkkk..",".krrrrk.","krrwwrrk","krrwwrrk",".krrrrk.","..krrk..","...kk..."],
 cloud:["....kkkk......","..kkwwwwkk....",".kwwwwwwwwkkk..","kwwwwwwwwwwwwk.","kwwwwwwwwwwwwwk","kkkkkkkkkkkkkkk"]
};

/* shop scene built from rectangles (32 x 30) */
(function buildShop(){
  const W=32,H=30, g=[...Array(H)].map(()=>Array(W).fill('.'));
  const rect=(x0,y0,x1,y1,ch)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=ch};
  const box=(x0,y0,x1,y1,fill)=>{rect(x0,y0,x1,y1,'k');rect(x0+1,y0+1,x1-1,y1-1,fill)};
  box(5,0,26,4,'b');                                     // sign board
  rect(9,5,9,6,'k'); rect(22,5,22,6,'k');                // sign posts
  box(2,9,29,28,'c');                                    // wall
  box(0,6,31,10,'w');                                    // awning
  for(let x=1;x<31;x++) if(Math.floor((x-1)/3)%2===0) rect(x,7,x,9,'r');
  box(4,13,11,21,'s'); box(20,13,27,21,'s');             // windows
  rect(6,17,9,18,'p'); rect(6,19,9,20,'b'); g[16][7]='r';// cake in window
  rect(22,18,25,20,'m'); rect(23,17,24,17,'y');          // cupcake-ish
  rect(4,22,11,22,'r'); rect(20,22,27,22,'r');           // flower boxes
  g[21][5]='n';g[21][8]='n';g[21][11]='n';g[21][21]='n';g[21][24]='n';g[21][27]='n';
  box(13,16,18,28,'r'); g[22][17]='y';                   // door
  rect(15,18,16,20,'p');                                 // door window
  rect(0,29,31,29,'u');                                  // ground line
  S.shop = g.map(r=>r.join(''));
})();

function svg(name, over={}){
  const rows=S[name]; if(!rows) return '';
  const h=rows.length, w=Math.max(...rows.map(r=>r.length));
  let rects='';
  rows.forEach((row,y)=>{
    let x=0;
    while(x<row.length){
      const ch=row[x]; if(ch==='.'||ch===' '){x++;continue}
      let run=1; while(row[x+run]===ch) run++;
      rects+=`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${over[ch]||PAL[ch]||'#f0f'}"/>`;
      x+=run;
    }
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

Object.assign(S,{
 phone:[".kkkkkkkk.","kuuuuuuuuk","kussssssuk","kuswwwwsuk","kussssssuk","kusppppsuk","kussssssuk","kuswwwwsuk","kussssssuk","kussssssuk","kuuuyyuuuk",".kkkkkkkk."],
 clock:["....kkkk....",".....kk.....","...kkkkkk...","..kwwwwwwk..",".kwwwwkwwwk.",".kwwwwkwwwk.",".kwwwwkkkwk.",".kwwwwwwwwk.",".kwwwwwwwwk.","..kwwwwwwk..","...kkkkkk..."],
 bino:[".kkk....kkk.","kuuuk..kuuuk","kuuukkkkuuuk","ksssk..ksssk","kswsk..kswsk","ksssk..ksssk",".kkk....kkk."],
 robot:[".....kk.....",".....yy.....","..kkkkkkkk..",".kvvvvvvvvk.",".kvwkvvwkvk.",".kvvvvvvvvk.",".kvvkkkkvvk.",".kvvvvvvvvk.","..kkkkkkkk..","...kvvvvk...","..kkkkkkkk.."],
 survival:["................","..n...n...n...n.",".nmn.nmn.nmn.nmn","..n...n...n...n.","kkkkkkkkkkkkkkkk","klldllldlllldllk","kcccccccccccccck","kbbbbbbbbbbbbbbk","kcccccccccccccck","kbbbbbbbbbbbbbbk","kbbbbbbbbbbbbbbk",".kkkkkkkkkkkkkk.","..gggggggggggg.."],
 star:["...k...","..kyk..","kkyyykk",".kyyyk.","..kyk..",".ky.yk.","k.....k"]
});
function paint(root=document){root.querySelectorAll('[data-sprite]').forEach(el=>{if(!el.dataset.painted){el.innerHTML=svg(el.dataset.sprite);el.dataset.painted=1}})}
document.addEventListener('DOMContentLoaded',()=>paint());
