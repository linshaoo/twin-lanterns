// Twin Lanterns — spot the difference. Two near-identical pictures,
// seven differences in each of three scenes. Mouse or keyboard.
import { LEVELS, drawScene } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
const PANELS = [{x:36,y:128},{x:664,y:128}]; // each 580x500
const PW = 580, PH = 500;

const q = new URLSearchParams(location.search);
const shot = q.get('shot');               // screenshot scenes: market|harbor|garden|win
const frozen = shot !== null;

const S = {
  level: 0, found: new Set(), mistakes: 0, score: 0, combo: 0,
  hints: 3, time: 0, started: false, won: false, allDone: false,
  cursor: {panel:0, x:290, y:250}, showCursor: false,
  marks: [],        // {panel,x,y,kind:'x',age}
  rings: [],        // {x,y,age} found celebration in panel coords (both panels)
  hintPulse: null,  // {x,y,age}
  toast: '', toastAge: 9, shake: 0, totalScore: 0, totalTime: 0,
};

function level(){ return LEVELS[S.level]; }
function remaining(){ return level().diffs.length - S.found.size; }
function say(msg){ statusEl.textContent = msg; }
function toast(msg){ S.toast = msg; S.toastAge = 0; say(msg); }

function startLevel(i, keepScore=false){
  S.level = i; S.found = new Set(); S.mistakes = 0; S.combo = 0;
  S.hints = 3; S.time = 0; S.started = false; S.won = false;
  S.marks = []; S.rings = []; S.hintPulse = null;
  if(!keepScore){ S.score = 0; }
  toast(`${level().name} — find ${level().diffs.length} differences`);
}
if(shot){
  const idx = {market:0, harbor:1, garden:2, win:0}[shot] ?? 0;
  startLevel(idx);
  const n = Math.min(level().diffs.length, parseInt(q.get('found')||'3',10)||0);
  for(let i=0;i<n;i++) S.found.add(i);
  S.score = n*140; S.combo = n; S.time = 74; S.started = true;
  if(shot==='win'){ for(let i=0;i<level().diffs.length;i++) S.found.add(i); S.won = true; S.score = 1180; }
  S.showCursor = q.get('cursor')==='1';
}

function guess(panel, x, y){
  if(S.won) return;
  S.started = true;
  const diffs = level().diffs;
  let best = -1, bestD = 1e9;
  diffs.forEach((d,i)=>{ const dist = Math.hypot(d.x-x, d.y-y); if(dist < bestD){ bestD = dist; best = i; } });
  if(best >= 0 && bestD <= diffs[best].r + 16 && !S.found.has(best)){
    S.found.add(best); S.combo++;
    const pts = 100 + (S.combo-1)*20;
    S.score += pts;
    S.rings.push({x:diffs[best].x, y:diffs[best].y, age:0});
    sfx.found(S.combo);
    if(remaining() === 0){
      S.won = true;
      const bonus = Math.max(0, 300 - Math.floor(S.time)*2) + S.hints*40 - S.mistakes*15;
      S.score += Math.max(0, bonus);
      S.totalScore += S.score; S.totalTime += S.time;
      if(S.level === LEVELS.length-1) S.allDone = true;
      sfx.win();
      toast(S.allDone ? 'All three scenes complete!' : `${level().name} complete!`);
    } else {
      toast(`Found ${diffs[best].label}! +${pts} · ${remaining()} to go`);
    }
  } else if(best >= 0 && bestD <= diffs[best].r + 16 && S.found.has(best)){
    toast('Already found that one');
  } else {
    S.mistakes++; S.combo = 0; S.shake = 1;
    S.score = Math.max(0, S.score - 25);
    S.marks.push({panel, x, y, age:0});
    sfx.wrong();
    toast(`Not there — ${remaining()} still hiding`);
  }
}

function useHint(){
  if(S.won || remaining()===0) return;
  if(S.hints <= 0){ toast('No hints left — trust your eyes'); return; }
  S.hints--; S.score = Math.max(0, S.score - 40);
  const left = level().diffs.filter((_,i)=>!S.found.has(i));
  const d = left[Math.floor(Math.random()*left.length)];
  S.hintPulse = {x:d.x, y:d.y, age:0};
  sfx.hint();
  toast(`Hint: look near ${d.label} (−40)`);
}

/* ---------- input ---------- */
function toGame(e){
  const r = cv.getBoundingClientRect();
  return { x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H };
}
const BUTTONS = [
  {id:'hint',   x:36,  y:648, w:150, h:46, label:'💡 Hint (H)'},
  {id:'restart',x:198, y:648, w:170, h:46, label:'↺ Restart (R)'},
  {id:'mute',   x:1094,y:648, w:150, h:46, label:'♪ Sound (M)'},
];
LEVELS.forEach((lv,i)=> BUTTONS.push({id:'level'+i, x:430+i*150, y:648, w:138, h:46, label:`${i+1} · ${lv.id[0].toUpperCase()+lv.id.slice(1)}`}));

cv.addEventListener('pointerdown', e=>{
  const p = toGame(e);
  if(S.won){
    // win overlay buttons
    if(p.x>490 && p.x<790 && p.y>430 && p.y<486){
      sfx.click();
      if(S.allDone){ S.totalScore=0; S.totalTime=0; S.allDone=false; startLevel(0); }
      else startLevel(S.level+1);
      sfx.level();
    }
    return;
  }
  for(const b of BUTTONS){
    if(p.x>=b.x && p.x<=b.x+b.w && p.y>=b.y && p.y<=b.y+b.h){
      if(b.id==='hint') useHint();
      else if(b.id==='restart'){ startLevel(S.level); sfx.click(); }
      else if(b.id==='mute'){ setMuted(!isMuted()); toast(isMuted()?'Sound off':'Sound on'); }
      else { startLevel(+b.id.slice(5)); sfx.level(); }
      return;
    }
  }
  PANELS.forEach((pan,i)=>{
    const x = p.x-pan.x, y = p.y-pan.y;
    if(x>=0 && x<PW && y>=0 && y<PH){ S.cursor={panel:i,x,y}; guess(i,x,y); }
  });
});
cv.addEventListener('pointermove', e=>{
  const p = toGame(e);
  PANELS.forEach((pan,i)=>{
    const x=p.x-pan.x, y=p.y-pan.y;
    if(x>=0&&x<PW&&y>=0&&y<PH) S.cursor={panel:i,x,y};
  });
});
addEventListener('keydown', e=>{
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? 6 : 22;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  S.showCursor = true;
  if(k==='arrowleft'||k==='a') S.cursor.x = Math.max(8, S.cursor.x-step);
  else if(k==='arrowright'||k==='d') S.cursor.x = Math.min(PW-8, S.cursor.x+step);
  else if(k==='arrowup'||k==='w') S.cursor.y = Math.max(8, S.cursor.y-step);
  else if(k==='arrowdown'||k==='s') S.cursor.y = Math.min(PH-8, S.cursor.y+step);
  else if(k==='tab'){ e.preventDefault(); S.cursor.panel = 1-S.cursor.panel; }
  else if(k==='enter'||k===' '){
    if(S.won){ if(S.allDone){S.totalScore=0;S.totalTime=0;S.allDone=false;startLevel(0);} else startLevel(S.level+1); }
    else guess(S.cursor.panel, S.cursor.x, S.cursor.y);
  }
  else if(k==='h') useHint();
  else if(k==='r') startLevel(S.level);
  else if(k==='m'){ setMuted(!isMuted()); toast(isMuted()?'Sound off':'Sound on'); }
  else if(k==='1'||k==='2'||k==='3'){ startLevel(+k-1); sfx.level(); }
  else if(k==='n' && S.won && !S.allDone) startLevel(S.level+1);
});

/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function circ(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); }
function fmtTime(s){ const m=Math.floor(s/60), ss=Math.floor(s%60); return `${m}:${String(ss).padStart(2,'0')}`; }

function drawBackground(t){
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0d1330'); g.addColorStop(.6,'#1a1c42'); g.addColorStop(1,'#241a3e');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // bokeh lanterns in the margins
  for(let i=0;i<26;i++){
    const x=(i*173)%W, y=(i*97)%H, r=14+(i%5)*9;
    const rg=ctx.createRadialGradient(x,y,2,x,y,r);
    rg.addColorStop(0,`rgba(255,${170+(i%4)*18},90,${.10+((i*7)%10)/90})`);
    rg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=rg; circ(x,y,r); ctx.fill();
  }
}
function drawHeader(t){
  ctx.textAlign='left'; ctx.textBaseline='middle';
  // lantern logo
  ctx.save(); ctx.translate(58,52);
  const rg=ctx.createRadialGradient(0,0,2,0,0,44);
  rg.addColorStop(0,'rgba(255,190,100,.65)'); rg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=rg; circ(0,0,44); ctx.fill();
  ctx.fillStyle='#ff8c5a'; ctx.beginPath(); ctx.ellipse(0,0,17,14,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff3cf'; ctx.beginPath(); ctx.ellipse(-5,-4,6,8,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(120,40,40,.6)'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.ellipse(0,0,8,14,0,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#5b2b2b'; rr(-6,-18,12,5,2); ctx.fill(); rr(-6,13,12,5,2); ctx.fill();
  ctx.restore();
  ctx.fillStyle='#fff3d6'; ctx.font='bold 37px Georgia,serif';
  ctx.fillText('Twin Lanterns', 88, 44);
  ctx.fillStyle='#c9b8e8'; ctx.font='italic 17px Georgia,serif';
  ctx.fillText(`${level().name} · ${level().sub.split('· ')[1]||''}`, 90, 76);
  // stat pills
  const pills=[
    [`${remaining()}`, remaining()===1?'difference left':'differences left', '#ffd166'],
    [`${S.found.size} / ${level().diffs.length}`, 'found', '#7dffc4'],
    [fmtTime(S.time), 'time', '#9fd8e8'],
    [`${S.score}`, 'score', '#ffafc5'],
    [`${S.mistakes}`, 'misses', '#c9b8e8'],
  ];
  let x=560;
  pills.forEach(([v,label,col],i)=>{
    const w=[150,104,96,104,92][i];
    ctx.fillStyle='rgba(255,255,255,.07)'; rr(x,22,w,66,14); ctx.fill();
    ctx.strokeStyle='rgba(255,220,170,.28)'; ctx.lineWidth=1.4; rr(x,22,w,66,14); ctx.stroke();
    ctx.fillStyle=col; ctx.font='bold 29px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(v, x+w/2, 47);
    ctx.fillStyle='#b9a8d8'; ctx.font='13px Georgia,serif';
    ctx.fillText(label, x+w/2, 73);
    x+=w+12;
  });
  // progress dots
  level().diffs.forEach((d,i)=>{
    const cx=596+i*34, cy=108;
    ctx.fillStyle= S.found.has(i)? '#ffd166':'rgba(255,255,255,.16)';
    circ(cx,cy,8); ctx.fill();
    if(S.found.has(i)){ ctx.fillStyle='#5b3a1a'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='center'; ctx.fillText('✓',cx,cy+1); }
  });
  ctx.fillStyle='#8f7fb8'; ctx.font='italic 14px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('Click a difference in either picture', 36, 108);
}
function drawPanel(i,t){
  const pan=PANELS[i];
  const sh = S.shake>0 ? Math.sin(t*70)*4*S.shake : 0;
  ctx.save(); ctx.translate(pan.x+sh, pan.y);
  // frame + shadow
  ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=26; ctx.shadowOffsetY=10;
  ctx.fillStyle='#0d1330'; rr(-4,-4,PW+8,PH+8,16); ctx.fill();
  ctx.shadowColor='transparent';
  ctx.save(); rr(0,0,PW,PH,13); ctx.clip();
  drawScene(ctx, level().id, i===1, frozen? 2.4 : t);
  ctx.restore();
  ctx.strokeStyle= i===S.cursor.panel&&S.showCursor? 'rgba(255,209,102,.85)':'rgba(255,220,170,.4)';
  ctx.lineWidth= i===S.cursor.panel&&S.showCursor? 3:2; rr(0,0,PW,PH,13); ctx.stroke();
  // found rings on both panels
  level().diffs.forEach((d,di)=>{
    if(!S.found.has(di)) return;
    ctx.strokeStyle='#ffd166'; ctx.lineWidth=3.4;
    ctx.shadowColor='rgba(255,190,80,.9)'; ctx.shadowBlur=12;
    circ(d.x,d.y,d.r*.78); ctx.stroke();
    ctx.shadowBlur=0;
    ctx.fillStyle='#ffd166'; circ(d.x+d.r*.55,d.y-d.r*.55,11); ctx.fill();
    ctx.fillStyle='#5b3a1a'; ctx.font='bold 13px Georgia,serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('✓', d.x+d.r*.55, d.y-d.r*.55+1);
  });
  // celebration rings
  S.rings.forEach(rg=>{
    const a=Math.max(0,1-rg.age*1.4);
    ctx.strokeStyle=`rgba(255,230,160,${a})`; ctx.lineWidth=3;
    circ(rg.x,rg.y,18+rg.age*70); ctx.stroke();
    for(let s=0;s<8;s++){ const ang=s/8*Math.PI*2+rg.age*2, rad=26+rg.age*86;
      ctx.fillStyle=`rgba(255,220,140,${a})`;
      circ(rg.x+Math.cos(ang)*rad, rg.y+Math.sin(ang)*rad, 3.2); ctx.fill(); }
  });
  // hint pulse
  if(S.hintPulse){
    const hp=S.hintPulse, a=Math.max(0,1-hp.age/2.6);
    ctx.strokeStyle=`rgba(125,255,196,${a})`; ctx.lineWidth=3.4;
    circ(hp.x,hp.y,34+Math.sin(hp.age*9)*9); ctx.stroke();
    circ(hp.x,hp.y,52+Math.sin(hp.age*9+1)*12); ctx.globalAlpha=a*.6; ctx.stroke(); ctx.globalAlpha=1;
  }
  // wrong marks
  S.marks.filter(m=>m.panel===i).forEach(m=>{
    const a=Math.max(0,1-m.age/1.1);
    ctx.strokeStyle=`rgba(255,95,110,${a})`; ctx.lineWidth=4; ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(m.x-13,m.y-13); ctx.lineTo(m.x+13,m.y+13);
    ctx.moveTo(m.x+13,m.y-13); ctx.lineTo(m.x-13,m.y+13); ctx.stroke();
  });
  // keyboard / mouse cursor ring
  if(S.showCursor && S.cursor.panel===i && !S.won){
    const {x,y}=S.cursor;
    ctx.strokeStyle='rgba(255,243,214,.95)'; ctx.lineWidth=2.4;
    circ(x,y,17); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x-26,y); ctx.lineTo(x-11,y); ctx.moveTo(x+11,y); ctx.lineTo(x+26,y);
    ctx.moveTo(x,y-26); ctx.lineTo(x,y-11); ctx.moveTo(x,y+11); ctx.lineTo(x,y+26); ctx.stroke();
    ctx.fillStyle='#ffd166'; circ(x,y,2.6); ctx.fill();
  }
  // panel caption pill, inside the frame
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.fillStyle='rgba(10,10,32,.66)'; rr(14,12,i===0?104:150,26,13); ctx.fill();
  ctx.fillStyle='#e8dcff'; ctx.font='bold 13px Georgia,serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(i===0?'◆ ORIGINAL':'◆ THE TWIN', 14+(i===0?104:150)/2, 26);
  ctx.restore();
}
function drawButtons(){
  BUTTONS.forEach(b=>{
    const active = b.id==='level'+S.level;
    const label = b.id==='hint'? `💡 Hint ×${S.hints} (H)` : b.id==='mute'? (isMuted()?'♪ Muted (M)':'♪ Sound (M)') : b.label;
    ctx.fillStyle= active? 'rgba(255,177,77,.9)':'rgba(255,255,255,.08)';
    rr(b.x,b.y,b.w,b.h,13); ctx.fill();
    ctx.strokeStyle= active? '#ffd166':'rgba(255,220,170,.32)'; ctx.lineWidth=1.6;
    rr(b.x,b.y,b.w,b.h,13); ctx.stroke();
    ctx.fillStyle= active? '#3a2410':'#e8dcff';
    ctx.font='bold 16px Georgia,serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(label, b.x+b.w/2, b.y+b.h/2+1);
  });
  ctx.fillStyle='#8f7fb8'; ctx.font='13px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('Arrows / WASD move the ring · Enter marks · Tab switches picture', W/2, 706);
}
function drawToast(){
  if(S.toastAge>3.2 || !S.toast) return;
  const a = S.toastAge<.18? S.toastAge/.18 : S.toastAge>2.7? (3.2-S.toastAge)/.5 : 1;
  ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,a));
  ctx.font='bold 19px Georgia,serif';
  const w=ctx.measureText(S.toast).width+52;
  ctx.fillStyle='rgba(16,14,40,.92)'; rr(W/2-w/2,94,w,42,21); ctx.fill();
  ctx.strokeStyle='rgba(255,209,102,.65)'; ctx.lineWidth=1.6; rr(W/2-w/2,94,w,42,21); ctx.stroke();
  ctx.fillStyle='#fff3d6'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(S.toast, W/2, 116);
  ctx.restore();
}
function drawWin(t){
  ctx.fillStyle='rgba(8,8,28,.62)'; ctx.fillRect(0,0,W,H);
  // confetti lanterns
  for(let i=0;i<34;i++){
    const x=(i*137)%W, y=((i*89 + (frozen?60:t*46))%(H+60))-30;
    ctx.fillStyle=['#ffd166','#ff8c5a','#7dffc4','#ffafc5','#9fd8e8'][i%5];
    ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(i+t)*.7);
    rr(-5,-8,10,16,5); ctx.fill(); ctx.restore();
  }
  const bw=560,bh=340,bx=W/2-bw/2,by=190;
  ctx.shadowColor='rgba(0,0,0,.6)'; ctx.shadowBlur=34; ctx.shadowOffsetY=14;
  const g=ctx.createLinearGradient(bx,by,bx,by+bh);
  g.addColorStop(0,'#2b2350'); g.addColorStop(1,'#1a173e');
  ctx.fillStyle=g; rr(bx,by,bw,bh,24); ctx.fill();
  ctx.shadowColor='transparent';
  ctx.strokeStyle='rgba(255,209,102,.75)'; ctx.lineWidth=2.4; rr(bx,by,bw,bh,24); ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#ffd166'; ctx.font='44px Georgia,serif';
  ctx.fillText('🏮', W/2, by+56);
  ctx.fillStyle='#fff3d6'; ctx.font='bold 38px Georgia,serif';
  ctx.fillText(S.allDone?'Every twin unmasked!':`${level().name} complete!`, W/2, by+112);
  ctx.fillStyle='#c9b8e8'; ctx.font='italic 18px Georgia,serif';
  ctx.fillText(S.allDone?'All three scenes solved — sharp eyes.':'All seven differences found.', W/2, by+148);
  const stats=S.allDone
    ? [[`${S.totalScore}`,'total score'],[fmtTime(S.totalTime),'total time'],[`${S.mistakes}`,'last misses']]
    : [[`${S.score}`,'score'],[fmtTime(S.time),'time'],[`${S.mistakes}`,'misses']];
  stats.forEach(([v,l],i)=>{
    const cx=W/2+(i-1)*160;
    ctx.fillStyle='#ffd166'; ctx.font='bold 32px Georgia,serif'; ctx.fillText(v,cx,by+198);
    ctx.fillStyle='#a892cc'; ctx.font='14px Georgia,serif'; ctx.fillText(l,cx,by+226);
  });
  const label=S.allDone?'↺ Play again':`Next: ${LEVELS[S.level+1].name} →`;
  ctx.fillStyle='#ffb14d'; rr(490,430,300,56,16); ctx.fill();
  ctx.fillStyle='#3a2410'; ctx.font='bold 20px Georgia,serif';
  ctx.fillText(label, W/2, 459);
  ctx.fillStyle='#8f7fb8'; ctx.font='13px Georgia,serif';
  ctx.fillText('or press Enter', W/2, 504);
}

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  const t=now/1000;
  if(!frozen){
    if(S.started && !S.won) S.time+=dt;
    S.toastAge+=dt; S.shake=Math.max(0,S.shake-dt*3.2);
    S.marks.forEach(m=>m.age+=dt); S.marks=S.marks.filter(m=>m.age<1.2);
    S.rings.forEach(r=>r.age+=dt); S.rings=S.rings.filter(r=>r.age<.85);
    if(S.hintPulse){ S.hintPulse.age+=dt; if(S.hintPulse.age>2.7) S.hintPulse=null; }
  } else { S.toastAge=9; }
  drawBackground(t);
  drawHeader(t);
  drawPanel(0,t); drawPanel(1,t);
  drawButtons();
  drawToast();
  if(S.won) drawWin(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say('Twin Lanterns. Find seven differences in either picture.');
