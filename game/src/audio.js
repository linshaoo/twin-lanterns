// Tiny synthesized sounds — no audio files, no network.
let ctx = null, muted = false;
export function setMuted(m){ muted = m; }
export function isMuted(){ return muted; }
function ac(){
  if(!ctx){ try{ ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch{ return null; } }
  if(ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur=0.18, type='sine', gain=0.12, when=0, slide=0){
  if(muted) return; const a = ac(); if(!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq+slide), t+dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+0.05);
}
export const sfx = {
  found(combo=1){ const base = 660 + Math.min(combo,6)*70; tone(base,.22,'sine',.14); tone(base*1.5,.3,'sine',.1,.07); tone(base*2,.34,'triangle',.06,.14); },
  wrong(){ tone(180,.22,'triangle',.1,0,-70); },
  hint(){ tone(1180,.16,'sine',.07); tone(1560,.22,'sine',.06,.09); },
  click(){ tone(520,.07,'triangle',.05); },
  win(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,.42,'sine',.11,i*.11)); },
  level(){ [392,523,659].forEach((f,i)=>tone(f,.3,'triangle',.09,i*.08)); },
};
