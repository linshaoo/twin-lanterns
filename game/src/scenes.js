// Twin Lanterns — three hand-drawn scenes. Each scene is drawn twice;
// the right-hand copy (`alt === true`) changes exactly the listed details.
// Panel-local coordinates: 580 x 500.

export const LEVELS = [
  {
    id:'market', name:'Lantern Night Market', sub:'Level 1 · the festival street',
    diffs:[
      {x:492,y:64, r:34,label:'the moon'},
      {x:118,y:118,r:30,label:'a paper lantern'},
      {x:292,y:150,r:32,label:'the tea sign'},
      {x:462,y:222,r:34,label:'the roof cat'},
      {x:180,y:330,r:40,label:'the stall awning'},
      {x:352,y:352,r:34,label:'the pumpkin pile'},
      {x:70, y:392,r:30,label:'a lit window'},
    ],
  },
  {
    id:'harbor', name:'Harbour at Dawn', sub:'Level 2 · first light on the water',
    diffs:[
      {x:104,y:66, r:38,label:'the rising sun'},
      {x:452,y:232,r:40,label:'the lighthouse bands'},
      {x:250,y:110,r:32,label:'the gulls'},
      {x:180,y:300,r:38,label:'the little sail'},
      {x:372,y:392,r:30,label:'the harbour buoy'},
      {x:521,y:282,r:30,label:'the cottage flag'},
      {x:76, y:414,r:32,label:'the fish crate'},
    ],
  },
  {
    id:'garden', name:'Moonlit Tea Garden', sub:'Level 3 · koi, maple and stone',
    diffs:[
      {x:88, y:70, r:32,label:'the crescent moon'},
      {x:470,y:120,r:34,label:'the maple branch'},
      {x:150,y:238,r:32,label:'the stone lantern'},
      {x:318,y:196,r:34,label:'the tea-house sign'},
      {x:240,y:398,r:36,label:'the orange koi'},
      {x:452,y:368,r:32,label:'the garden frog'},
      {x:112,y:322,r:42,label:'the bamboo shoots'},
    ],
  },
];

// deterministic pseudo-random from a seed, so both panels match star for star
function rng(seed){ let s = seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
function circ(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); }
function ell(c,x,y,rx,ry,rot=0){ c.beginPath(); c.ellipse(x,y,rx,ry,rot,0,Math.PI*2); }
function poly(c,pts){ c.beginPath(); pts.forEach((p,i)=> i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); }
function grad(c,x0,y0,x1,y1,stops){ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(s=>g.addColorStop(s[0],s[1])); return g; }
function glow(c,x,y,r,color){ const g=c.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,color); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; circ(c,x,y,r); c.fill(); }

function stars(c,seed,n,ymax=210){
  const r=rng(seed);
  for(let i=0;i<n;i++){ const x=r()*580,y=r()*ymax,s=r()*1.7+.5,a=.35+r()*.65;
    c.fillStyle=`rgba(255,246,214,${a})`; circ(c,x,y,s); c.fill();
    if(s>1.9){ c.strokeStyle=`rgba(255,246,214,${a*.55})`; c.lineWidth=1;
      c.beginPath(); c.moveTo(x-5,y); c.lineTo(x+5,y); c.moveTo(x,y-5); c.lineTo(x,y+5); c.stroke(); } }
}
function lantern(c,x,y,r,color,glowA=.5){
  glow(c,x,y,r*3.1,`rgba(255,176,84,${glowA})`);
  c.strokeStyle='rgba(30,20,40,.8)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x,y-r-16); c.lineTo(x,y-r+2); c.stroke();
  const g=grad(c,x-r,y-r,x+r,y+r,[[0,'#fff3cf'],[.35,color],[1,'#8c2f2f']]);
  c.fillStyle=g; ell(c,x,y,r,r*.82); c.fill();
  c.strokeStyle='rgba(90,30,30,.45)'; c.lineWidth=1.4;
  for(const k of[-.62,-.3,0,.3,.62]){ c.beginPath(); c.ellipse(x,y,Math.max(2,r*Math.abs(k)),r*.82,0,0,Math.PI*2); c.stroke(); }
  c.fillStyle='#5b2b2b'; rr(c,x-r*.34,y-r*.92,r*.68,7,3); c.fill(); rr(c,x-r*.34,y+r*.78,r*.68,7,3); c.fill();
  c.strokeStyle='#e8b34b'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x,y+r*.85); c.lineTo(x,y+r*1.35); c.stroke();
  c.fillStyle='#e8b34b'; poly(c,[[x-5,y+r*1.35],[x+5,y+r*1.35],[x,y+r*1.75]]); c.fill();
}
function roof(c,x,y,w,h,color='#2c2a4e'){
  c.fillStyle=color; poly(c,[[x-14,y],[x+w/2,y-h],[x+w+14,y],[x+w-6,y+12],[x+6,y+12]]); c.fill();
  c.strokeStyle='rgba(255,214,150,.28)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x-14,y); c.lineTo(x+w/2,y-h); c.lineTo(x+w+14,y); c.stroke();
  c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=1;
  for(let i=1;i<7;i++){ const t=i/7; c.beginPath();
    c.moveTo(x-14+(w/2+14)*t, y-h*t+3); c.lineTo(x+w+14-(w/2+14)*t, y-h*t+3); c.stroke(); }
}
function windowLit(c,x,y,w,h,lit=true){
  c.fillStyle='#191631'; rr(c,x-3,y-3,w+6,h+6,4); c.fill();
  c.fillStyle= lit? grad(c,x,y,x,y+h,[[0,'#ffe9ad'],[1,'#f5a84e']]) : '#232046';
  rr(c,x,y,w,h,3); c.fill();
  c.strokeStyle='rgba(70,40,30,.75)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x+w/2,y); c.lineTo(x+w/2,y+h); c.moveTo(x,y+h/2); c.lineTo(x+w,y+h/2); c.stroke();
  if(lit) glow(c,x+w/2,y+h/2,w*1.15,'rgba(255,190,90,.35)');
}
function cat(c,x,y,s,hat){
  c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle='#141126';
  ell(c,0,0,26,15); c.fill(); circ(c,22,-13,12); c.fill();
  poly(c,[[13,-22],[17,-34],[22,-23]]); c.fill(); poly(c,[[24,-23],[30,-34],[33,-21]]); c.fill();
  c.strokeStyle='#141126'; c.lineWidth=7; c.lineCap='round';
  c.beginPath(); c.moveTo(-24,-2); c.quadraticCurveTo(-44,-16,-38,-34); c.stroke();
  c.fillStyle='#ffd98a'; circ(c,26,-14,2.2); c.fill(); circ(c,18,-14,2.2); c.fill();
  if(hat){ c.fillStyle='#e4573d'; poly(c,[[10,-26],[34,-26],[22,-48]]); c.fill();
    c.fillStyle='#ffd98a'; circ(c,22,-48,4.5); c.fill(); }
  c.restore();
}

/* ---------------- Level 1: night market ---------------- */
function drawMarket(c,alt,t){
  c.fillStyle=grad(c,0,0,0,500,[[0,'#131a3e'],[.45,'#2b2350'],[.72,'#5a3358'],[1,'#2a1e3e']]);
  c.fillRect(0,0,580,500);
  stars(c,7,90);
  // moon (diff 1: full vs crescent)
  glow(c,492,64,86,'rgba(255,238,190,.5)');
  c.fillStyle='#fff2c8'; circ(c,492,64,30); c.fill();
  c.fillStyle='rgba(232,205,150,.7)'; circ(c,480,54,6); c.fill(); circ(c,502,76,4.5); c.fill();
  if(alt){ c.fillStyle='#1a2048'; circ(c,510,52,27); c.fill(); }
  // distant roofs
  c.fillStyle='#1d1a3d';
  poly(c,[[0,250],[70,196],[150,250],[150,500],[0,500]]); c.fill();
  poly(c,[[400,240],[490,182],[580,240],[580,500],[400,500]]); c.fill();
  // left house + window (diff 7)
  c.fillStyle='#3a2b52'; c.fillRect(18,300,150,150);
  roof(c,10,302,166,52);
  windowLit(c,46,368,48,52,!alt);
  windowLit(c,112,368,40,52,true);
  // right house
  c.fillStyle='#43305a'; c.fillRect(404,292,158,158);
  roof(c,396,294,174,56,'#332a55');
  windowLit(c,436,356,42,50,true); windowLit(c,500,356,42,50,true);
  cat(c,462,230,1,alt); // diff 4: party hat
  // centre tea house
  c.fillStyle='#4c3560'; c.fillRect(196,252,196,198);
  roof(c,186,254,216,64,'#2e2852');
  windowLit(c,222,330,52,62,true); windowLit(c,316,330,52,62,true);
  // hanging sign (diff 3: glyph)
  c.strokeStyle='#191631'; c.lineWidth=4; c.beginPath(); c.moveTo(292,196); c.lineTo(292,118); c.stroke();
  glow(c,292,150,64,'rgba(255,190,90,.4)');
  c.fillStyle=grad(c,262,116,322,184,[[0,'#fff0c2'],[1,'#f2b45c']]); rr(c,262,116,60,68,9); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; rr(c,262,116,60,68,9); c.stroke();
  c.fillStyle='#7a2e2e'; c.font='bold 42px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle';
  c.fillText(alt?'酒':'茶',292,152);
  // lantern strings
  const sway=Math.sin(t*1.3)*3;
  c.strokeStyle='rgba(20,16,40,.85)'; c.lineWidth=2.5;
  c.beginPath(); c.moveTo(-6,86); c.quadraticCurveTo(290,150,586,74); c.stroke();
  const cols=['#ff7a59','#ffb84d','#ff5f7e','#ffd166','#ff8c5a'];
  for(let i=0;i<7;i++){ const x=34+i*86, y=104+Math.sin(i/6*Math.PI)*26 - i*2;
    // diff 2: second lantern turns teal
    lantern(c,x+sway*(i%2?1:-1),y+18,17,(alt&&i===1)?'#2ec4b6':cols[i%5],.42); }
  lantern(c,118,118,0,'#000',0); // anchor (invisible, keeps diff point honest)
  // market stall left-centre (diff 5: awning colour)
  c.fillStyle='#5a3a3a'; c.fillRect(96,344,168,10);
  c.fillStyle='#3c2a44'; c.fillRect(104,354,152,86);
  for(let i=0;i<8;i++){ c.fillStyle= i%2? (alt?'#2e7f86':'#c94f4f') : '#f6e3c0';
    poly(c,[[80+i*24,350],[104+i*24,350],[100+i*24,314],[84+i*24,314]]); c.fill();
    c.beginPath(); c.arc(92+i*24,350,12,0,Math.PI); c.fill(); }
  c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=2; c.beginPath(); c.moveTo(84,348); c.lineTo(276,348); c.stroke();
  c.fillStyle='#2c2138'; c.fillRect(92,348,6,92); c.fillRect(262,348,6,92);
  // jars & bowls on stall
  const jarCols=['#e4573d','#f2b45c','#7fb069','#4d96ff','#c77dff'];
  jarCols.forEach((col,i)=>{ const x=122+i*30; c.fillStyle=col;
    ell(c,x,392,12,15); c.fill(); c.fillStyle='rgba(255,255,255,.35)'; ell(c,x-4,386,4,7); c.fill();
    c.fillStyle='#5b2b2b'; rr(c,x-7,374,14,6,3); c.fill(); });
  // pumpkin pile (diff 6: one pumpkin becomes a melon / vanishes to 2)
  const pump=(x,y,r,col)=>{ c.fillStyle=col; ell(c,x,y,r,r*.82); c.fill();
    c.strokeStyle='rgba(90,40,10,.5)'; c.lineWidth=1.6;
    for(const k of[-.55,0,.55]){ c.beginPath(); c.ellipse(x,y,Math.max(2,r*Math.abs(k)),r*.82,0,0,Math.PI*2); c.stroke(); }
    c.fillStyle='#4a6b35'; rr(c,x-3,y-r*.95,6,9,3); c.fill(); };
  pump(322,392,24,'#e87c2e'); pump(372,394,26,'#f08c3a'); pump(347,362,21,alt?'#7fb069':'#e87c2e');
  // crates right
  c.fillStyle='#6b4a35'; rr(c,452,398,104,52,5); c.fill();
  c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(452,424); c.lineTo(556,424); c.moveTo(504,398); c.lineTo(504,450); c.stroke();
  ['#ff5f7e','#ffd166','#ff8c5a','#c77dff','#7fb069'].forEach((col,i)=>{ c.fillStyle=col; circ(c,470+i*18,394,10); c.fill(); });
  // street + reflections
  c.fillStyle=grad(c,0,440,0,500,[[0,'#33244a'],[1,'#1c1636']]); c.fillRect(0,440,580,60);
  const r=rng(31);
  for(let i=0;i<46;i++){ const x=r()*580,y=448+r()*46,w=14+r()*44;
    c.fillStyle=`rgba(255,${150+((r()*70)|0)},90,${.10+r()*.22})`; rr(c,x,y,w,3,2); c.fill(); }
  // fireflies
  for(let i=0;i<16;i++){ const x=(i*97+Math.sin(t*1.7+i)*16+580)%580, y=250+((i*53)%180)+Math.cos(t*2.1+i*2)*8;
    glow(c,x,y,10,'rgba(255,230,150,.55)'); c.fillStyle='#ffe9a8'; circ(c,x,y,1.8); c.fill(); }
}

/* ---------------- Level 2: harbour dawn ---------------- */
function drawHarbor(c,alt,t){
  c.fillStyle=grad(c,0,0,0,500,[[0,'#2b3a6e'],[.38,'#7a5a8e'],[.58,'#e88ca0'],[.72,'#f7c08a'],[1,'#2e4a6e']]);
  c.fillRect(0,0,580,500);
  stars(c,11,40,150);
  // sun (diff 1: higher & bigger)
  const sy=alt?52:82, sr=alt?38:30;
  glow(c,104,sy,120,'rgba(255,196,110,.65)');
  c.fillStyle=grad(c,104,sy-sr,104,sy+sr,[[0,'#fff3cf'],[1,'#ffb84d']]); circ(c,104,sy,sr); c.fill();
  // clouds
  c.fillStyle='rgba(255,214,196,.85)';
  const cloud=(x,y,s)=>{ ell(c,x,y,44*s,15*s); c.fill(); ell(c,x+30*s,y+4*s,34*s,12*s); c.fill(); ell(c,x-32*s,y+5*s,30*s,11*s); c.fill(); };
  cloud(210,86,1); cloud(390,58,.8); cloud(500,120,.65); cloud(70,168,.7);
  c.fillStyle='rgba(255,180,170,.5)'; cloud(300,140,.9);
  // gulls (diff 3: one extra / missing)
  const gull=(x,y,s)=>{ c.strokeStyle='#2c2a4e'; c.lineWidth=2.6; c.lineCap='round';
    c.beginPath(); c.moveTo(x-13*s,y); c.quadraticCurveTo(x-5*s,y-8*s,x,y);
    c.quadraticCurveTo(x+5*s,y-8*s,x+13*s,y); c.stroke(); };
  gull(224,104,1); gull(262,122,.8); gull(292,96,.65);
  if(alt) gull(250,84,1.15);
  // headland + lighthouse (diff 2: band colour)
  c.fillStyle='#33406e'; poly(c,[[380,500],[430,300],[580,268],[580,500]]); c.fill();
  c.fillStyle='#3d4c7e'; poly(c,[[380,500],[430,300],[500,282],[470,500]]); c.fill();
  const lx=452;
  c.fillStyle='#f6ead8'; poly(c,[[lx-24,300],[lx-16,168],[lx+16,168],[lx+24,300]]); c.fill();
  c.fillStyle=alt?'#2e7f86':'#c94f4f';
  poly(c,[[lx-21,262],[lx+21,262],[lx+23,292],[lx-23,292]]); c.fill();
  poly(c,[[lx-18,206],[lx+18,206],[lx+19,234],[lx-19,234]]); c.fill();
  c.fillStyle='#2c2a4e'; rr(c,lx-20,140,40,30,4); c.fill();
  glow(c,lx,155,58,'rgba(255,230,160,.75)');
  c.fillStyle='#ffe9a8'; circ(c,lx,155,10); c.fill();
  poly(c,[[lx-24,142],[lx,118],[lx+24,142]]); c.fillStyle='#2c2a4e'; c.fill();
  // light beam
  c.fillStyle='rgba(255,236,180,.16)';
  poly(c,[[lx,155],[lx-230,110+Math.sin(t*.7)*14],[lx-230,196+Math.sin(t*.7)*14]]); c.fill();
  windowLit(c,lx-9,238,18,24,true);
  // cottages right (diff 6: flag colour)
  c.fillStyle='#f0e2cc'; c.fillRect(478,296,86,58);
  roof(c,472,298,98,34,'#8c4a4a');
  windowLit(c,494,314,24,28,true); windowLit(c,528,314,24,28,true);
  c.strokeStyle='#2c2a4e'; c.lineWidth=3; c.beginPath(); c.moveTo(521,266); c.lineTo(521,296); c.stroke();
  c.fillStyle=alt?'#ffd166':'#e4573d';
  poly(c,[[521,266],[549,273],[521,281]]); c.fill();
  // sea
  c.fillStyle=grad(c,0,330,0,500,[[0,'#7a6a9e'],[.25,'#3f5a86'],[1,'#22355c']]); c.fillRect(0,330,580,170);
  const r=rng(41);
  for(let i=0;i<70;i++){ const x=r()*580,y=340+r()*150,w=10+r()*46;
    c.fillStyle= x<190? `rgba(255,196,120,${.14+r()*.3})` : `rgba(200,220,255,${.08+r()*.18})`;
    rr(c,x,y,w,2.6,2); c.fill(); }
  // sun path
  for(let i=0;i<12;i++){ const y=342+i*13,w=54-i*2.6+Math.sin(t*2+i)*8;
    c.fillStyle=`rgba(255,205,130,${.34-i*.02})`; rr(c,104-w/2,y,w,4,2); c.fill(); }
  // boat (diff 4: sail colour)
  const bob=Math.sin(t*1.6)*3;
  c.save(); c.translate(180,318+bob);
  c.strokeStyle='#3a2b3a'; c.lineWidth=4; c.beginPath(); c.moveTo(0,6); c.lineTo(0,-96); c.stroke();
  c.fillStyle=alt?'#ffd166':'#fff4e0';
  poly(c,[[4,-94],[4,-8],[58,-8]]); c.fill();
  c.fillStyle=alt?'#e4573d':'#f2b45c';
  poly(c,[[-4,-86],[-4,-8],[-42,-8]]); c.fill();
  c.fillStyle='#8c4a3a'; poly(c,[[-56,8],[64,8],[44,34],[-38,34]]); c.fill();
  c.fillStyle='#6b3527'; poly(c,[[-56,8],[64,8],[58,18],[-50,18]]); c.fill();
  lantern(c,0,-104,9,'#ffb84d',.6);
  c.restore();
  // small boat far
  c.save(); c.translate(322,352+Math.sin(t*1.3+2)*2); c.scale(.55,.55);
  c.fillStyle='#fff4e0'; poly(c,[[0,-70],[0,0],[40,0]]); c.fill();
  c.fillStyle='#4a3a5e'; poly(c,[[-40,4],[48,4],[32,24],[-28,24]]); c.fill(); c.restore();
  // buoy (diff 5: stripes swapped / light)
  const by=392+Math.sin(t*2.2)*3;
  glow(c,372,by-26,34,alt?'rgba(120,255,190,.6)':'rgba(255,120,120,.55)');
  c.fillStyle=alt?'#2ec4b6':'#e4573d'; poly(c,[[356,by+16],[388,by+16],[380,by-8],[364,by-8]]); c.fill();
  c.fillStyle='#fff4e0'; c.fillRect(360,by+2,24,7);
  c.strokeStyle='#2c2a4e'; c.lineWidth=3; c.beginPath(); c.moveTo(372,by-8); c.lineTo(372,by-24); c.stroke();
  c.fillStyle=alt?'#7dffc4':'#ff8a8a'; circ(c,372,by-27,5); c.fill();
  // dock + fish crate (diff 7: fish count/colour)
  c.fillStyle='#5a4030'; c.fillRect(0,438,220,14);
  for(let i=0;i<6;i++){ c.fillStyle='#4a3428'; c.fillRect(12+i*38,452,10,48); }
  c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=2;
  for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(i*38,438); c.lineTo(i*38,452); c.stroke(); }
  c.fillStyle='#7a5a3a'; rr(c,40,398,72,42,4); c.fill();
  c.strokeStyle='rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(40,419); c.lineTo(112,419); c.stroke();
  const fish=(x,y,col)=>{ c.fillStyle=col; ell(c,x,y,15,6.5); c.fill();
    poly(c,[[x-14,y],[x-24,y-7],[x-24,y+7]]); c.fill();
    c.fillStyle='#22355c'; circ(c,x+8,y-1.5,2); c.fill(); };
  fish(66,402,'#9fd8e8'); fish(88,408,'#c0e8f4');
  if(!alt) fish(76,394,'#ffd166'); else fish(76,394,'#ff8fab');
  // barrels
  [[140,420],[172,424]].forEach(([x,y])=>{ c.fillStyle='#8c6242'; ell(c,x,y,17,22); c.fill();
    c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=2;
    c.beginPath(); c.moveTo(x-16,y-8); c.lineTo(x+16,y-8); c.moveTo(x-16,y+9); c.lineTo(x+16,y+9); c.stroke(); });
}

/* ---------------- Level 3: tea garden ---------------- */
function drawGarden(c,alt,t){
  c.fillStyle=grad(c,0,0,0,500,[[0,'#101c3a'],[.5,'#1d3350'],[1,'#14263e']]);
  c.fillRect(0,0,580,500);
  stars(c,23,80,190);
  // crescent moon (diff 1: flipped)
  glow(c,88,70,78,'rgba(255,240,200,.45)');
  c.fillStyle='#fff2c8'; circ(c,88,70,27); c.fill();
  c.fillStyle='#142040'; circ(c,alt?74:102,60,24); c.fill();
  // far hills & pines
  c.fillStyle='#1a2f47'; poly(c,[[0,270],[120,190],[260,262],[400,196],[580,268],[580,500],[0,500]]); c.fill();
  const pine=(x,y,s,col='#16302e')=>{ c.fillStyle='#2c2118'; c.fillRect(x-3*s,y,6*s,34*s);
    c.fillStyle=col;
    ell(c,x,y-6*s,44*s,15*s); c.fill(); ell(c,x-24*s,y+8*s,32*s,12*s); c.fill(); ell(c,x+24*s,y+8*s,32*s,12*s); c.fill(); };
  pine(52,238,1); pine(540,230,1.1); pine(486,258,.8);
  // tea house centre
  c.fillStyle='#e8dcc4'; c.fillRect(238,222,168,116);
  c.fillStyle='rgba(120,90,60,.55)';
  for(let i=0;i<5;i++) c.fillRect(238+i*34,222,3,116);
  roof(c,226,224,192,58,'#24304e');
  windowLit(c,262,262,44,54,true); windowLit(c,340,262,44,54,true);
  // sign (diff 4)
  glow(c,318,196,52,'rgba(255,190,90,.38)');
  c.fillStyle=grad(c,292,168,344,224,[[0,'#fff0c2'],[1,'#f2b45c']]); rr(c,292,168,52,56,8); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; rr(c,292,168,52,56,8); c.stroke();
  c.fillStyle='#7a2e2e'; c.font='bold 34px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle';
  c.fillText(alt?'月':'茶',318,198);
  // maple branch top-right (diff 2: leaf colour)
  c.strokeStyle='#241a20'; c.lineWidth=9; c.lineCap='round';
  c.beginPath(); c.moveTo(586,44); c.quadraticCurveTo(520,84,452,104); c.stroke();
  c.lineWidth=5; c.beginPath(); c.moveTo(520,72); c.quadraticCurveTo(500,116,470,138); c.stroke();
  const leafCols=alt?['#ffd166','#f2b45c','#ffe29a']:['#e4573d','#c94f4f','#f08c5a'];
  const r=rng(53);
  for(let i=0;i<42;i++){ const x=440+r()*140,y=52+r()*104,s=6+r()*9;
    c.save(); c.translate(x,y); c.rotate(r()*Math.PI);
    c.fillStyle=leafCols[i%3]; poly(c,[[0,-s],[s*.45,0],[0,s],[-s*.45,0]]); c.fill(); c.restore(); }
  // falling leaves
  for(let i=0;i<10;i++){ const x=430+((i*61+t*22)%150), y=110+((i*47+t*30)%220);
    c.save(); c.translate(x,y); c.rotate(t*2+i); c.fillStyle=leafCols[i%3];
    poly(c,[[0,-6],[3,0],[0,6],[-3,0]]); c.fill(); c.restore(); }
  // bamboo left (diff 7: extra shoot)
  const bamboo=(x,h)=>{ c.strokeStyle='#3f7a4e'; c.lineWidth=9; c.lineCap='round';
    c.beginPath(); c.moveTo(x,470); c.quadraticCurveTo(x+8,470-h/2,x+16,470-h); c.stroke();
    c.strokeStyle='rgba(220,255,220,.5)'; c.lineWidth=2;
    for(let y=440;y>480-h;y-=42){ c.beginPath(); c.moveTo(x-4,y); c.lineTo(x+12,y-6); c.stroke(); }
    c.fillStyle='#57a05e';
    for(let i=0;i<6;i++){ const y=470-h+18+i*30; ell(c,x+22,y,20,5.5,-.5); c.fill(); ell(c,x-8,y+12,18,5,.5); c.fill(); } };
  bamboo(34,300); bamboo(66,248);
  if(alt) bamboo(98,196); else bamboo(98,120);
  // stone lantern (diff 3: lit vs dark)
  const lx=150,ly=238;
  if(!alt) glow(c,lx,ly,66,'rgba(255,205,120,.6)');
  c.fillStyle='#8a93a6'; rr(c,lx-26,ly+34,52,12,4); c.fill(); rr(c,lx-8,ly+8,16,28,3); c.fill();
  rr(c,lx-20,ly-16,40,26,4); c.fill();
  c.fillStyle=alt?'#3a4258':'#ffe1a0'; rr(c,lx-12,ly-10,24,15,3); c.fill();
  c.fillStyle='#6e778c'; poly(c,[[lx-30,ly-16],[lx,ly-40],[lx+30,ly-16]]); c.fill();
  circ(c,lx,ly-44,6); c.fill();
  // second lantern right, always lit
  const mx=498,my=292; glow(c,mx,my,52,'rgba(255,205,120,.5)');
  c.fillStyle='#8a93a6'; rr(c,mx-20,my+26,40,10,4); c.fill(); rr(c,mx-6,my+6,12,22,3); c.fill();
  rr(c,mx-16,my-12,32,20,4); c.fill(); c.fillStyle='#ffe1a0'; rr(c,mx-9,my-7,18,11,3); c.fill();
  c.fillStyle='#6e778c'; poly(c,[[mx-24,my-12],[mx,my-32],[mx+24,my-12]]); c.fill();
  // ground, path, pond
  c.fillStyle=grad(c,0,338,0,500,[[0,'#1e3d33'],[1,'#122a28']]); c.fillRect(0,338,580,162);
  c.fillStyle='#2a5240'; ell(c,290,352,330,30); c.fill();
  // stepping stones
  c.fillStyle='#7d8798';
  [[300,356,34],[282,388,40],[306,424,46],[276,462,52]].forEach(([x,y,w])=>{ ell(c,x,y,w,w*.34); c.fill();
    c.fillStyle='rgba(255,255,255,.18)'; ell(c,x-6,y-4,w*.6,w*.18); c.fill(); c.fillStyle='#7d8798'; });
  // pond left-bottom with koi (diff 5: koi colour)
  c.fillStyle=grad(c,40,360,300,500,[[0,'#1d4a5e'],[1,'#123044']]);
  ell(c,168,442,158,62); c.fill();
  c.strokeStyle='rgba(180,230,255,.35)'; c.lineWidth=2; ell(c,168,442,158,62); c.stroke();
  const koi=(x,y,col,ang)=>{ c.save(); c.translate(x,y); c.rotate(ang);
    c.fillStyle=col; ell(c,0,0,26,10); c.fill();
    poly(c,[[-24,0],[-40,-11],[-40,11]]); c.fill();
    c.fillStyle='rgba(255,255,255,.75)'; ell(c,8,-2,10,5.5); c.fill();
    c.fillStyle='#12263e'; circ(c,17,-3,2.2); c.fill(); c.restore(); };
  const swim=Math.sin(t*1.1)*10;
  koi(240+swim,398,alt?'#c77dff':'#ff8c42',.25);
  koi(120-swim,452,'#fff4e0',-.3);
  koi(196,470,'#e4573d',.12);
  // lily pads
  [[84,420],[262,446],[150,414]].forEach(([x,y])=>{ c.fillStyle='#3f8a52';
    c.beginPath(); c.arc(x,y,17,.5,Math.PI*2-.4); c.lineTo(x,y); c.closePath(); c.fill(); });
  c.fillStyle='#ffafc5'; circ(c,84,414,6); c.fill(); circ(c,262,440,5); c.fill();
  // ripples
  c.strokeStyle='rgba(190,235,255,.4)'; c.lineWidth=1.6;
  for(let i=0;i<5;i++){ ell(c,90+i*44,430+((i*29)%52),16+Math.sin(t*2+i)*4,5); c.stroke(); }
  // frog on rock (diff 6: colour / crown)
  c.fillStyle='#6e778c'; ell(c,452,392,44,20); c.fill(); ell(c,438,380,28,15); c.fill();
  const fx=452,fy=368;
  c.fillStyle=alt?'#f2b45c':'#57b06e'; ell(c,fx,fy,19,14); c.fill();
  circ(c,fx-10,fy-12,7); c.fill(); circ(c,fx+10,fy-12,7); c.fill();
  c.fillStyle='#fff'; circ(c,fx-10,fy-13,4.6); c.fill(); circ(c,fx+10,fy-13,4.6); c.fill();
  c.fillStyle='#14263e'; circ(c,fx-10,fy-13,2.4); c.fill(); circ(c,fx+10,fy-13,2.4); c.fill();
  c.strokeStyle='rgba(20,50,30,.7)'; c.lineWidth=2;
  c.beginPath(); c.arc(fx,fy+1,9,.25,Math.PI-.25); c.stroke();
  if(alt){ c.fillStyle='#ffd166'; poly(c,[[fx-10,fy-22],[fx-10,fy-32],[fx-3,fy-25],[fx,fy-34],[fx+4,fy-25],[fx+10,fy-32],[fx+10,fy-22]]); c.fill(); }
  // grass tufts + fireflies
  c.strokeStyle='#3f8a52'; c.lineWidth=2.4; c.lineCap='round';
  const r2=rng(67);
  for(let i=0;i<40;i++){ const x=r2()*580,y=356+r2()*136;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x-4,y-12,x-8,y-16);
    c.moveTo(x,y); c.quadraticCurveTo(x+3,y-13,x+8,y-17); c.stroke(); }
  for(let i=0;i<14;i++){ const x=(i*83+Math.sin(t*1.5+i)*18+580)%580, y=250+((i*41)%190)+Math.cos(t*1.9+i)*7;
    glow(c,x,y,10,'rgba(190,255,190,.5)'); c.fillStyle='#dcffd2'; circ(c,x,y,1.8); c.fill(); }
}

export function drawScene(c, levelId, alt, t){
  c.save(); c.beginPath(); c.rect(0,0,580,500); c.clip();
  if(levelId==='market') drawMarket(c,alt,t);
  else if(levelId==='harbor') drawHarbor(c,alt,t);
  else drawGarden(c,alt,t);
  c.restore();
}
