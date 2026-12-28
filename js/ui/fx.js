// Effetti grafici degli scontri, disegnati in codice (Web Animations API): ogni abilità ha il suo.
// playFx(kind, elementoSorgente, [elementiBersaglio]) restituisce la durata in ms.
const NS = 'http://www.w3.org/2000/svg';
let layer = null; let speed = 1;
export const setFxLayer = (el) => { layer = el; };
export const setFxSpeed = (s) => { speed = s || 1; };
const D = (ms) => ms / speed;
const rnd = (a, b) => a + Math.random() * (b - a);
function rel(el) { const L = layer.getBoundingClientRect(); const r = el.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height, cx: r.left - L.left + r.width / 2, cy: r.top - L.top + r.height / 2 }; }
function mk(cls, css) { const d = document.createElement('div'); d.className = `fxp ${cls}`; Object.assign(d.style, css); layer.appendChild(d); return d; }
function run(el, frames, opts) { const a = el.animate(frames, { fill: 'forwards', easing: 'ease-out', ...opts, duration: D(opts.duration), delay: D(opts.delay || 0) }); a.onfinish = () => el.remove(); return a; }
function part(o) {
  const d = mk(o.cls || '', { left: `${o.x}px`, top: `${o.y}px`, width: `${o.w || 6}px`, height: `${o.h || o.w || 6}px`, background: o.bg || o.color, borderRadius: o.br || (o.round ? '50%' : '2px'),
    boxShadow: o.glow ? `0 0 ${o.glow}px ${o.color}` : '', opacity: 0, marginLeft: `${-(o.w || 6) / 2}px`, marginTop: `${-(o.h || o.w || 6) / 2}px`, ...(o.css || {}) });
  if (o.text) { d.textContent = o.text; d.style.color = o.color; d.style.background = 'none'; d.style.fontSize = `${o.w || 18}px`; d.style.width = 'auto'; d.style.height = 'auto'; }
  run(d, [{ transform: `translate(0,0) rotate(0deg) scale(${o.s0 ?? 1})`, opacity: o.o0 ?? 1 }, { transform: `translate(${o.dx || 0}px,${o.dy || 0}px) rotate(${o.rot || 0}deg) scale(${o.s1 ?? 1})`, opacity: 0 }], { duration: o.dur || 600, delay: o.delay || 0, easing: o.ease || 'ease-out' });
  return d;
}
function ring(cx, cy, r0, r1, color, dur = 600, delay = 0, thick = 3, fill = false) {
  const d = mk('fx-ring', { left: `${cx}px`, top: `${cy}px`, width: `${r0 * 2}px`, height: `${r0 * 2}px`, marginLeft: `${-r0}px`, marginTop: `${-r0}px`, border: `${thick}px solid ${color}`, borderRadius: '50%', boxShadow: `0 0 14px ${color}`, background: fill ? `${color}33` : 'none', opacity: 0 });
  run(d, [{ transform: 'scale(1)', opacity: 0.95 }, { transform: `scale(${r1 / r0})`, opacity: 0 }], { duration: dur, delay });
}
function flash(color, o = 0.45, dur = 320) { const d = mk('fx-flash', { inset: '0', background: color, opacity: 0 }); run(d, [{ opacity: o }, { opacity: 0 }], { duration: dur, easing: 'ease-out' }); }
function shake(amp = 6, dur = 360) { const b = layer.parentNode; if (!b || !b.animate) return; b.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-amp}px,${amp / 2}px)` }, { transform: `translate(${amp}px,${-amp / 2}px)` }, { transform: `translate(${-amp / 2}px,0)` }, { transform: 'translate(0,0)' }], { duration: D(dur) }); }
function svgBox() { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'fxp fx-svg'); s.setAttribute('width', layer.clientWidth); s.setAttribute('height', layer.clientHeight); layer.appendChild(s); return s; }
function path(svg, d, color, w, glow = 8) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.style.filter = `drop-shadow(0 0 ${glow}px ${color})`; svg.appendChild(p); return p; }
function zig(a, b, jit = 18, n = 8) { let d = `M${a.x},${a.y}`; for (let i = 1; i <= n; i++) { const t = i / n; d += ` L${a.x + (b.x - a.x) * t + (i < n ? rnd(-jit, jit) : 0)},${a.y + (b.y - a.y) * t + (i < n ? rnd(-jit / 2, jit / 2) : 0)}`; } return d; }
function bolt(a, b, color = '#bfe3ff', w = 3) { const s = svgBox(); path(s, zig(a, b), color, w + 4, 14).style.opacity = 0.45; path(s, zig(a, b, 14), '#ffffff', w, 6); s.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }, { opacity: 0 }], { duration: D(420) }).onfinish = () => s.remove(); }
function streak(a, b, color, dur = 260) {
  const dx = b.x - a.x; const dy = b.y - a.y; const len = Math.hypot(dx, dy); const ang = Math.atan2(dy, dx);
  const d = mk('fx-streak', { left: `${a.x}px`, top: `${a.y}px`, width: `${len}px`, height: '6px', background: `linear-gradient(90deg,transparent,${color})`, transformOrigin: '0 50%', transform: `rotate(${ang}rad) scaleX(0)`, borderRadius: '4px', boxShadow: `0 0 12px ${color}`, opacity: 0 });
  run(d, [{ transform: `rotate(${ang}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${ang}rad) scaleX(1)`, opacity: 1, offset: 0.55 }, { transform: `rotate(${ang}rad) scaleX(1)`, opacity: 0 }], { duration: dur });
}
function slashMark(cx, cy, color, ang, len = 80, delay = 0, w = 4) {
  const d = mk('fx-slash', { left: `${cx - len / 2}px`, top: `${cy}px`, width: `${len}px`, height: `${w}px`, background: `linear-gradient(90deg,transparent,${color},transparent)`, boxShadow: `0 0 10px ${color}`, transformOrigin: '50% 50%', transform: `rotate(${ang}deg) scaleX(0)`, opacity: 0 });
  run(d, [{ transform: `rotate(${ang}deg) scaleX(0)`, opacity: 1 }, { transform: `rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: 0.35 }, { transform: `rotate(${ang}deg) scaleX(1.1)`, opacity: 0 }], { duration: 380, delay });
}
export function sparks(t, color = '#ffe3a0', n = 8, big = false) {
  const x = t.cx; const y = t.cy;
  for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2); const r = rnd(24, big ? 90 : 60); part({ x, y, w: rnd(3, big ? 8 : 6), color, round: true, glow: 8, dx: Math.cos(a) * r, dy: Math.sin(a) * r, dur: rnd(300, 520) }); }
}
export const hitSparks = (el, color, crit) => { if (layer) sparks(rel(el), color, crit ? 14 : 7, crit); };
export function crack(cx, cy, w, color) { const s = svgBox(); for (let k = 0; k < 3; k++) { const ang = Math.PI / 2 + rnd(-0.9, 0.9); const e = { x: cx + Math.cos(ang) * rnd(40, w), y: cy + Math.abs(Math.sin(ang)) * rnd(10, 36) }; path(s, zig({ x: cx, y: cy }, e, 10, 6), color, 3, 4); } s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: D(700) }).onfinish = () => s.remove(); }
function vines(cx, cy, h, color, n = 4) {
  const s = svgBox();
  for (let k = 0; k < n; k++) { const x0 = cx + (k - (n - 1) / 2) * 22; const d = `M${x0},${cy + h / 2} C${x0 - 24},${cy + h / 6} ${x0 + 24},${cy - h / 6} ${x0 + rnd(-10, 10)},${cy - h / 2}`; const p = path(s, d, color, 3.5, 6); const len = p.getTotalLength ? p.getTotalLength() : 200; p.style.strokeDasharray = len; p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: D(420), delay: D(k * 60), fill: 'both' }); }
  s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: D(900) }).onfinish = () => s.remove();
}
const rise = (s, color, n, o = {}) => { for (let i = 0; i < n; i++) part({ x: s.cx + rnd(-s.w * 0.4, s.w * 0.4), y: s.y + s.h * rnd(0.55, 0.95), w: o.w || rnd(5, 10), h: o.h, color, round: o.round !== false, glow: o.glow ?? 8, dx: rnd(-20, 20), dy: -rnd(60, 150), rot: o.rot || 0, dur: rnd(600, 1000), delay: rnd(0, 300), text: o.text, br: o.br }); };
const rocks = (cx, cy, n, spread, fromTop) => { for (let i = 0; i < n; i++) { const x = cx + rnd(-spread, spread); part({ x, y: fromTop ? cy - rnd(150, 240) : cy + 30, w: rnd(14, 26), h: rnd(12, 22), bg: 'linear-gradient(135deg,#b9b2a1,#6d6759)', color: '#8a8372', br: '4px', css: { border: '1px solid #4b463b' }, dx: fromTop ? rnd(-6, 6) : rnd(-12, 12), dy: fromTop ? rnd(190, 250) : -rnd(40, 90), rot: rnd(-120, 120), dur: fromTop ? 420 : 520, delay: rnd(0, 260), o0: 1, ease: fromTop ? 'ease-in' : 'ease-out' }); } };
// ---- v0.12: animazioni dei colpi base per tipo di arma, critici, colpi di grazia e sequenza cinematica ----
function arcSlash(t, color, flip = 1, w = 120, thick = 7, delay = 0) {
  const svg = svgBox(); const x0 = t.cx - flip * w * 0.5; const x1 = t.cx + flip * w * 0.5; const y0 = t.cy - w * 0.55; const y1 = t.cy + w * 0.4;
  const d = `M${x0},${y0} Q${t.cx + flip * w * 0.55},${t.cy - w * 0.35} ${x1},${y1}`; const p1 = path(svg, d, color, thick + 6, 14); p1.style.opacity = 0.45; const p2 = path(svg, d, '#ffffff', thick, 6);
  for (const p of [p1, p2]) { const len = p.getTotalLength ? p.getTotalLength() : 200; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: D(170), delay: D(delay), fill: 'forwards', easing: 'ease-out' }); }
  svg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: D(420 + delay), fill: 'forwards' }).onfinish = () => svg.remove();
}
function projectile(a, b, o = {}) {
  const dx = b.x - a.x; const dy = b.y - a.y; const ang = Math.atan2(dy, dx) * 180 / Math.PI; const dist = Math.hypot(dx, dy);
  const d = mk('fx-proj', { left: `${a.x}px`, top: `${a.y}px`, width: `${o.len || 54}px`, height: `${o.h || 6}px`, marginTop: `${-(o.h || 6) / 2}px`, background: o.bg || 'linear-gradient(90deg,transparent,#ffffff)', clipPath: o.clip || 'polygon(0 40%,78% 40%,78% 0,100% 50%,78% 100%,78% 60%,0 60%)', filter: `drop-shadow(0 0 6px ${o.color || '#cfe9ff'})`, transformOrigin: '0 50%', opacity: 0 });
  run(d, [{ transform: `translate(0,0) rotate(${ang}deg)`, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg)`, opacity: 0 }], { duration: o.dur || Math.max(200, Math.min(340, dist * 0.9)), easing: 'cubic-bezier(.3,.1,.6,1)' });
  return o.dur || Math.max(200, Math.min(340, dist * 0.9));
}
function orb(a, b, color, size = 22, dur = 300) {
  const d = mk('fx-orb', { left: `${a.x}px`, top: `${a.y}px`, width: `${size}px`, height: `${size}px`, marginLeft: `${-size / 2}px`, marginTop: `${-size / 2}px`, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%,#fff,${color} 55%,transparent 75%)`, boxShadow: `0 0 18px ${color}`, opacity: 0 });
  run(d, [{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) scale(1)`, opacity: 1, offset: 0.9 }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) scale(1.5)`, opacity: 0 }], { duration: dur, easing: 'ease-in' });
}
const after = (ms, fn) => setTimeout(fn, D(ms));
const rays = (cx, cy, color, n = 10, len = 70, thick = 3) => {
  const svg = svgBox(); for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n + rnd(-0.15, 0.15); const r0 = 14; const r1 = len * rnd(0.7, 1.1); path(svg, `M${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1}`, color, thick, 8); }
  svg.animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: D(460), fill: 'forwards', easing: 'ease-out' }).onfinish = () => svg.remove(); svg.style.transformOrigin = `${cx}px ${cy}px`;
};
function vignette(color = '#05030c', o = 0.7, dur = 1000) { const d = mk('fx-vig', { inset: '0', background: `radial-gradient(circle at 50% 55%,transparent 30%,${color} 95%)`, opacity: 0 }); run(d, [{ opacity: 0 }, { opacity: o, offset: 0.2 }, { opacity: o, offset: 0.75 }, { opacity: 0 }], { duration: dur }); }
function beam(cx, y0, y1, color, dur = 700) { const d = mk('fx-beam', { left: `${cx - 22}px`, top: `${y0}px`, width: '44px', height: `${Math.max(40, y1 - y0)}px`, background: `linear-gradient(180deg,transparent,${color} 35%,#fff 70%,${color})`, filter: 'blur(1px)', opacity: 0, transformOrigin: '50% 0' }); run(d, [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 0.95, transform: 'scaleY(1)', offset: 0.3 }, { opacity: 0, transform: 'scaleY(1)' }], { duration: dur }); }
const WCOL = { aria: '#cfe9ff', terra: '#e7c97a', acqua: '#7fd8f5' };
const KINDS = {
  bolt(s, T) { let prev = { x: s.cx, y: s.cy - s.h * 0.25 }; T.forEach((t, i) => setTimeout(() => { bolt(prev, { x: t.cx, y: t.cy }); sparks(t, '#cfe9ff', 10); prev = { x: t.cx, y: t.cy }; }, D(i * 170))); return 520 + 170 * T.length; },
  'bolt-big'(s, T) { const t = T[0]; flash('#dff1ff', 0.6, 420); bolt({ x: t.cx + 10, y: 0 }, { x: t.cx, y: t.cy }, '#9ad4ff', 8); setTimeout(() => bolt({ x: t.cx - 20, y: 0 }, { x: t.cx, y: t.cy }, '#cfe9ff', 5), D(120)); sparks(t, '#e8f6ff', 18, true); ring(t.cx, t.cy, 20, 130, '#9ad4ff', 520); shake(9, 420); return 900; },
  storm(s, T) { flash('#0a1a33', 0.45, 700); T.forEach((t, i) => { setTimeout(() => { bolt({ x: t.cx + rnd(-25, 25), y: 0 }, { x: t.cx, y: t.cy }, '#9ad4ff', 5); sparks(t, '#cfe9ff', 9); }, D(120 + i * 150)); }); setTimeout(() => flash('#ffffff', 0.4, 200), D(200)); shake(5, 400); return 900 + T.length * 120; },
  dash(s, T) { const t = T[0]; streak({ x: s.cx, y: s.cy }, { x: t.cx, y: t.cy }, '#e8f2ff'); setTimeout(() => { slashMark(t.cx, t.cy, '#ffffff', -35, 110); slashMark(t.cx, t.cy + 6, '#cfe3ff', 35, 100, 90); sparks(t, '#e8f2ff', 8); }, D(180)); return 700; },
  feathers(s, T) { const t = T[0]; for (let i = 0; i < 12; i++) part({ x: s.cx, y: s.cy, w: 16, h: 6, color: '#ffffff', glow: 6, br: '50%', dx: t.cx - s.cx + rnd(-26, 26), dy: t.cy - s.cy + rnd(-30, 30), rot: rnd(200, 600), dur: 380, delay: i * 55, ease: 'ease-in' }); for (let k = 0; k < 3; k++) slashMark(t.cx + rnd(-14, 14), t.cy + rnd(-20, 20), '#ffffff', rnd(-50, 50), 70, 260 + k * 150); return 950; },
  wind(s) { for (let i = 0; i < 3; i++) ring(s.cx, s.cy, 24, 100 + i * 26, '#d6ecff', 700, i * 130, 3); rise(s, '#eaf5ff', 12); return 900; },
  song(s) { for (let i = 0; i < 3; i++) ring(s.cx, s.cy, 20, 120 + i * 30, '#ffe9a8', 800, i * 160, 2); for (let i = 0; i < 6; i++) part({ x: s.cx + rnd(-50, 50), y: s.y + s.h * 0.4, color: '#ffe9a8', text: ['♪', '♫'][i % 2], w: rnd(18, 28), dx: rnd(-30, 30), dy: -rnd(60, 120), dur: 900, delay: i * 90, glow: 10 }); return 1000; },
  'song-wave'(s, T) { for (let i = 0; i < 3; i++) ring(s.cx, s.cy, 30, 520, '#cfe3ff', 800, i * 150, 4, true); T.forEach((t) => sparks(t, '#cfe3ff', 7)); for (let i = 0; i < 5; i++) part({ x: s.cx + rnd(-40, 40), y: s.cy - 20, color: '#ffe9a8', text: '♪', w: 22, dx: rnd(-90, 90), dy: -rnd(40, 140), dur: 800, delay: i * 90 }); return 1000; },
  wall(s) { rocks(s.cx, s.cy, 8, s.w * 0.7, false); ring(s.cx, s.cy, 30, 90, '#8fae4a', 700, 120, 3, true); return 800; },
  'wall-big'(s) { rocks(s.cx, s.cy, 14, s.w * 0.8, false); ring(s.cx, s.cy, 30, 110, '#f0cf7e', 800, 100, 4, true); ring(s.cx, s.cy, 20, 80, '#8fae4a', 700, 220, 3, true); shake(4, 300); return 950; },
  impact(s, T) { const t = T[0]; ring(t.cx, t.cy, 14, 120, '#e7d9a8', 480, 0, 5); sparks(t, '#e7d9a8', 12, true); rocks(t.cx, t.cy, 6, 40, false); shake(8, 350); return 650; },
  quake(s, T) { const t = T[0]; crack(t.cx, t.y + t.h * 0.9, 120, '#d9c27a'); rocks(t.cx, t.y + t.h * 0.85, 7, 60, false); ring(t.cx, t.y + t.h * 0.9, 20, 130, '#b9a35f', 520, 0, 4); shake(8, 420); return 800; },
  'quake-big'(s, T) { const t = T[0]; flash('#ffb020', 0.3, 420); crack(t.cx, t.y + t.h * 0.9, 190, '#ffcf5a'); crack(t.cx, t.y + t.h * 0.9, 190, '#d9c27a'); rocks(t.cx, t.y + t.h * 0.85, 12, 90, false); ring(t.cx, t.y + t.h * 0.9, 20, 190, '#ffb020', 640, 0, 5); shake(12, 520); return 950; },
  rocks(s, T) { T.forEach((t, i) => { rocks(t.cx, t.cy, 5, 40, true); setTimeout(() => { sparks(t, '#cfc6b0', 8); ring(t.cx, t.y + t.h * 0.9, 10, 70, '#b9b2a1', 420); }, D(420 + i * 60)); }); setTimeout(() => shake(8, 360), D(430)); return 1000; },
  vines(s) { vines(s.cx, s.cy, s.h * 0.9, '#4ade80', 5); rise(s, '#b9e46b', 12, { w: 8, br: '60% 0 60% 0', round: false, rot: 160 }); return 950; },
  thorns(s, T) { const t = T[0]; vines(t.cx, t.cy, t.h * 0.9, '#6fbf4a', 4); for (let i = 0; i < 8; i++) part({ x: t.cx + rnd(-50, 50), y: t.cy + rnd(-40, 40), w: 5, h: 16, color: '#9be26a', br: '2px 2px 0 0', dx: rnd(-14, 14), dy: -rnd(14, 36), rot: rnd(-40, 40), dur: 500, delay: 200 + i * 40 }); return 950; },
  bloom(s) { ring(s.cx, s.cy, 20, 110, '#ffd36b', 800, 0, 3, true); rise(s, '#ffd1e8', 10, { w: 9, br: '60% 0 60% 0', round: false, rot: 200 }); rise(s, '#9be26a', 10, { w: 8, br: '60% 0 60% 0', round: false, rot: -200 }); return 1000; },
  wave(s, T) { const w = layer.clientWidth; const h = layer.clientHeight; const d = mk('fx-wave', { left: `${-w * 0.45}px`, top: `${h * 0.12}px`, width: `${w * 0.5}px`, height: `${h * 0.6}px`, background: 'linear-gradient(90deg,transparent,rgba(79,195,232,.55),rgba(190,240,255,.85))', borderRadius: '0 60% 60% 0', filter: 'blur(1px)', opacity: 0 }); run(d, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${w * 1.45}px)`, opacity: 0.2 }], { duration: 850, easing: 'ease-in-out' }); T.forEach((t, i) => setTimeout(() => sparks(t, '#9fe6ff', 9), D(300 + i * 90))); return 1050; },
  tsunami(s, T) { const w = layer.clientWidth; const h = layer.clientHeight; flash('#0b3a66', 0.35, 900); for (let k = 0; k < 2; k++) { const d = mk('fx-wave', { left: `${-w * 0.55}px`, top: `${h * (0.02 + k * 0.1)}px`, width: `${w * 0.6}px`, height: `${h * 0.78}px`, background: 'linear-gradient(90deg,transparent,rgba(35,120,200,.7),rgba(190,240,255,.9))', borderRadius: '0 70% 70% 0', opacity: 0 }); run(d, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${w * 1.6}px)`, opacity: 0.2 }], { duration: 950, delay: k * 140, easing: 'ease-in-out' }); } T.forEach((t, i) => setTimeout(() => { sparks(t, '#bfeaff', 12, true); ring(t.cx, t.cy, 14, 90, '#9fe6ff', 500); }, D(380 + i * 90))); shake(10, 700); return 1300; },
  whirl(s, T) { const t = T[0]; const d = mk('fx-whirl', { left: `${t.cx}px`, top: `${t.cy}px`, width: '150px', height: '150px', marginLeft: '-75px', marginTop: '-75px', borderRadius: '50%', background: 'conic-gradient(from 0deg,rgba(79,195,232,0),rgba(79,195,232,.9),rgba(255,255,255,.9),rgba(79,195,232,0))', opacity: 0, filter: 'blur(1px)' }); run(d, [{ transform: 'rotate(0deg) scale(.3)', opacity: 1 }, { transform: 'rotate(540deg) scale(1.1)', opacity: 0.9, offset: 0.7 }, { transform: 'rotate(720deg) scale(1.3)', opacity: 0 }], { duration: 850 }); sparks(t, '#9fe6ff', 10); return 950; },
  ice(s, T) { const t = T[0]; ring(t.cx, t.cy, 16, 100, '#bfeaff', 500, 0, 3, true); for (let i = 0; i < 12; i++) { const a = rnd(0, Math.PI * 2); part({ x: t.cx, y: t.cy, w: 12, h: 22, bg: 'linear-gradient(180deg,#f2fbff,#7fd0f5)', color: '#bfeaff', br: '50% 50% 4px 4px', css: { clipPath: 'polygon(50% 0,100% 100%,0 100%)' }, glow: 8, dx: Math.cos(a) * rnd(40, 100), dy: Math.sin(a) * rnd(30, 80), rot: rnd(-200, 200), dur: 650, delay: i * 25 }); } flash('#cfefff', 0.25, 300); return 850; },
  'ice-big'(s, T) { const t = T[0]; flash('#e6f8ff', 0.55, 520); ring(t.cx, t.cy, 20, 170, '#bfeaff', 700, 0, 5, true); for (let i = 0; i < 22; i++) { const a = rnd(0, Math.PI * 2); part({ x: t.cx, y: t.cy, w: 16, h: 34, bg: 'linear-gradient(180deg,#ffffff,#6fc8f0)', color: '#bfeaff', css: { clipPath: 'polygon(50% 0,100% 100%,0 100%)' }, glow: 10, dx: Math.cos(a) * rnd(50, 150), dy: Math.sin(a) * rnd(40, 110), rot: rnd(-260, 260), dur: 800, delay: i * 20 }); } shake(8, 420); return 1000; },
  blizzard(s, T) { flash('#7fb8e8', 0.25, 900); const w = layer.clientWidth; const h = layer.clientHeight; for (let i = 0; i < 46; i++) part({ x: rnd(0, w), y: -10, w: rnd(3, 8), color: '#ffffff', round: true, glow: 4, dx: rnd(-90, -30), dy: h + 20, dur: rnd(700, 1100), delay: rnd(0, 500), ease: 'linear' }); T.forEach((t, i) => setTimeout(() => sparks(t, '#e6f6ff', 8), D(500 + i * 80))); return 1300; },
  drops(s) { ring(s.cx, s.cy, 20, 90, '#4fc3e8', 700, 0, 3, true); rise(s, '#7fd8f5', 14, { w: 8, br: '50% 50% 50% 50% / 60% 60% 40% 40%', round: false }); return 950; },
  'drops-big'(s) { ring(s.cx, s.cy, 20, 130, '#4fc3e8', 800, 0, 4, true); ring(s.cx, s.cy, 20, 90, '#bfeaff', 800, 160, 3); rise(s, '#7fd8f5', 24, { w: 9, br: '50%' }); return 1050; },
  geyser(s) { const d = mk('fx-geyser', { left: `${s.cx - 26}px`, top: `${s.y - 70}px`, width: '52px', height: `${s.h + 80}px`, background: 'linear-gradient(180deg,rgba(210,245,255,.9),rgba(79,195,232,.75))', borderRadius: '30px 30px 8px 8px', transformOrigin: '50% 100%', opacity: 0, boxShadow: '0 0 20px #4fc3e8' }); run(d, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 0.95, offset: 0.4 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 900 }); rise(s, '#bfeaff', 18, { w: 8, br: '50%' }); ring(s.cx, s.y + s.h * 0.9, 20, 120, '#4fc3e8', 700, 0, 3, true); return 1000; },
  warn(s) { flash('#ff2a2a', 0.22, 600); ring(s.cx, s.cy, 20, 150, '#ff5a5a', 700, 0, 4); ring(s.cx, s.cy, 20, 100, '#ffb36b', 700, 160, 3); return 800; },
  enrage(s) { flash('#ff1a1a', 0.35, 800); ring(s.cx, s.cy, 30, 200, '#ff3b3b', 800, 0, 5); sparks(s, '#ff8a6a', 18, true); shake(10, 500); return 900; },
  summon(s) { flash('#3b1a66', 0.3, 700); ring(s.cx, s.cy, 20, 160, '#b48cff', 800, 0, 4, true); sparks(s, '#c9a8ff', 16, true); return 900; },
  heavy(s, T) { const t = T[0]; flash('#ff2a2a', 0.38, 420); slashMark(t.cx, t.cy - 24, '#ff6a6a', -30, 150, 60, 7); slashMark(t.cx, t.cy, '#ff6a6a', -30, 150, 150, 7); slashMark(t.cx, t.cy + 24, '#ff6a6a', -30, 150, 240, 7); sparks(t, '#ff8a6a', 16, true); shake(12, 500); return 800; },
  // ----- colpi base per tipo di arma (v0.12) -----
  'w-bolt'(s, T) { const t = T[0]; bolt({ x: s.cx, y: s.cy - s.h * 0.2 }, { x: t.cx, y: t.cy }, '#cfe9ff', 3); sparks(t, '#cfe9ff', 9); return 360; },
  'w-dagger'(s, T) { const t = T[0]; streak({ x: s.cx, y: s.cy }, { x: t.cx, y: t.cy }, '#eef6ff', 180); after(130, () => { slashMark(t.cx, t.cy, '#ffffff', -32, 120, 0, 5); slashMark(t.cx, t.cy + 4, '#cfe3ff', 32, 110, 70, 5); slashMark(t.cx, t.cy - 6, '#ffffff', 0, 100, 140, 4); sparks(t, '#eef6ff', 10); }); return 560; },
  'w-bow'(s, T) { const t = T[0]; const dur = projectile({ x: s.cx, y: s.cy - s.h * 0.1 }, { x: t.cx, y: t.cy }, { color: '#bfe3ff', bg: 'linear-gradient(90deg,transparent,#eaf5ff 45%,#fff)' }); after(dur, () => { ring(t.cx, t.cy, 8, 60, '#d6ecff', 360, 0, 3); sparks(t, '#eaf5ff', 8); }); return dur + 320; },
  'w-smash'(s, T) { const t = T[0]; after(40, () => { ring(t.cx, t.y + t.h * 0.85, 14, 140, '#e7d9a8', 520, 0, 6); rocks(t.cx, t.y + t.h * 0.85, 6, 60, false); crack(t.cx, t.y + t.h * 0.9, 110, '#d9c27a'); sparks(t, '#e7d9a8', 12, true); shake(9, 380); }); return 640; },
  'w-pick'(s, T) { const t = T[0]; slashMark(t.cx - 6, t.cy - 10, '#f0cf7e', 55, 110, 0, 6); after(120, () => { sparks(t, '#ffd36b', 14, true); for (let i = 0; i < 6; i++) part({ x: t.cx, y: t.cy, w: rnd(5, 9), h: rnd(4, 8), bg: '#b9a35f', dx: rnd(-70, 70), dy: rnd(-60, 20), rot: rnd(-240, 240), dur: 460 }); shake(5, 260); }); return 520; },
  'w-axe'(s, T) { const t = T[0]; arcSlash(t, '#ffb36b', 1, 150, 9); after(150, () => { sparks(t, '#ffcf8a', 12, true); ring(t.cx, t.cy, 10, 80, '#ffb36b', 380, 0, 4); shake(7, 300); }); return 560; },
  'w-trident'(s, T) { const t = T[0]; const a = { x: s.cx, y: s.cy }; for (let k = -1; k <= 1; k++) streak({ x: a.x, y: a.y + k * 12 }, { x: t.cx, y: t.cy + k * 14 }, '#8fe3ff', 220); after(180, () => { ring(t.cx, t.cy, 10, 90, '#4fc3e8', 440, 0, 4, true); for (let i = 0; i < 12; i++) part({ x: t.cx, y: t.cy, w: rnd(4, 8), color: '#bfeaff', round: true, glow: 6, dx: rnd(-70, 70), dy: rnd(-80, 10), dur: 480 }); }); return 560; },
  'w-spear'(s, T) { const t = T[0]; const dur = projectile({ x: s.cx, y: s.cy }, { x: t.cx, y: t.cy }, { len: 120, h: 8, color: '#bfeaff', bg: 'linear-gradient(90deg,transparent,#9fd8ff 40%,#fff)', clip: 'polygon(0 42%,84% 42%,84% 18%,100% 50%,84% 82%,84% 58%,0 58%)', dur: 230 }); after(dur, () => { ring(t.cx, t.cy, 8, 70, '#e8fbff', 360, 0, 4); sparks(t, '#e8fbff', 10); }); return dur + 300; },
  'w-slash'(s, T) { const t = T[0]; arcSlash(t, '#bfeaff', -1, 140, 8); after(140, () => { sparks(t, '#e6f8ff', 12, true); for (let i = 0; i < 6; i++) part({ x: t.cx + rnd(-30, 30), y: t.cy + rnd(-30, 20), w: 6, h: 14, bg: 'linear-gradient(135deg,#fff,#9fd8ff)', rot: rnd(-200, 200), dy: 26, dx: rnd(-20, 20), dur: 520 }); }); return 520; },
  'w-song'(s, T) { const t = T[0]; for (let i = 0; i < 5; i++) part({ x: s.cx + rnd(-20, 20), y: s.cy - 20, color: '#ffe9a8', text: ['♪', '♫', '♬'][i % 3], w: 22, dx: t.cx - s.cx + rnd(-30, 30), dy: t.cy - s.cy + rnd(-30, 30), rot: rnd(-60, 60), dur: 420, delay: i * 50 }); after(380, () => { ring(t.cx, t.cy, 8, 70, '#ffe9a8', 380, 0, 3); sparks(t, '#ffe9a8', 8); }); return 640; },
  'w-nature'(s, T) { const t = T[0]; for (let i = 0; i < 7; i++) part({ x: s.cx, y: s.cy, w: 10, h: 6, color: '#7be07b', br: '60% 0 60% 0', glow: 6, dx: t.cx - s.cx + rnd(-26, 26), dy: t.cy - s.cy + rnd(-26, 26), rot: rnd(200, 520), dur: 380, delay: i * 40 }); after(340, () => { sparks(t, '#9be26a', 10); for (let i = 0; i < 3; i++) part({ x: t.cx + rnd(-24, 24), y: t.cy + 20, w: 5, h: 18, color: '#6fbf4a', br: '2px 2px 50% 50%', dy: -26, dur: 420 }); }); return 620; },
  'w-water'(s, T) { const t = T[0]; orb({ x: s.cx, y: s.cy }, { x: t.cx, y: t.cy }, '#6fd0f0', 24, 300); after(300, () => { ring(t.cx, t.cy, 10, 90, '#4fc3e8', 420, 0, 4, true); for (let i = 0; i < 12; i++) part({ x: t.cx, y: t.cy, w: rnd(4, 9), color: '#bfeaff', round: true, glow: 6, dx: rnd(-70, 70), dy: rnd(-70, 20), dur: 460 }); }); return 640; },
  'w-claw'(s, T) { const t = T[0]; for (let k = 0; k < 3; k++) slashMark(t.cx + (k - 1) * 18, t.cy, '#ff6a6a', -60, 90, k * 70, 5); after(160, () => sparks(t, '#ff9a8a', 8)); return 480; },
  // firma: bagliore doppio dell'arma speciale
  'w-sig'(s, T) { const t = T[0]; ring(s.cx, s.cy, 16, 90, '#ffe9a8', 480, 0, 3, true); rays(t.cx, t.cy, '#ffe9a8', 8, 70, 3); return 520; },
  // ----- colpo critico: esplosione a raggi e riverbero -----
  critburst(s, T) { const t = T[0]; flash('#fff6d6', 0.22, 260); rays(t.cx, t.cy, '#ffd45a', 12, 96, 4); ring(t.cx, t.cy, 12, 110, '#ffd45a', 420, 0, 5); sparks(t, '#ffd45a', 16, true); shake(7, 280); return 500; },
  // ----- colpo di grazia -----
  finisher(s, T) { const t = T[0]; ring(t.cx, t.cy, 12, 100, '#ffffff', 420, 0, 4); for (let i = 0; i < 16; i++) part({ x: t.cx + rnd(-t.w * 0.25, t.w * 0.25), y: t.cy + rnd(-t.h * 0.25, t.h * 0.25), w: rnd(6, 14), h: rnd(6, 14), bg: 'linear-gradient(135deg,#fff,#c9b6ff)', glow: 6, color: '#c9b6ff', dx: rnd(-110, 110), dy: rnd(-110, 70), rot: rnd(-420, 420), dur: 640 }); return 640; },
  'finisher-boss'(s, T) { const t = T[0]; flash('#ffffff', 0.55, 520); vignette('#05030c', 0.5, 1100); ring(t.cx, t.cy, 20, 230, '#ffffff', 700, 0, 6); ring(t.cx, t.cy, 20, 170, '#ffd45a', 800, 150, 4, true); rays(t.cx, t.cy, '#ffe9a8', 16, 150, 4); for (let i = 0; i < 34; i++) part({ x: t.cx + rnd(-t.w * 0.35, t.w * 0.35), y: t.cy + rnd(-t.h * 0.35, t.h * 0.35), w: rnd(8, 20), h: rnd(8, 20), bg: 'linear-gradient(135deg,#fff,#ffd45a)', glow: 8, color: '#ffd45a', dx: rnd(-190, 190), dy: rnd(-190, 110), rot: rnd(-540, 540), dur: 980 }); shake(14, 700); return 1100; },
  // ----- ingresso del boss -----
  bossintro(s) { vignette('#12020a', 0.78, 1500); ring(s.cx, s.cy, 30, 260, '#ff3b3b', 900, 0, 5); ring(s.cx, s.cy, 20, 180, '#ffb36b', 900, 200, 3); flash('#ff2a2a', 0.22, 600); shake(11, 700); return 1000; },
  // ----- abilità più forte: sequenza cinematica -----
  ult(s, T) { const w = layer.clientWidth; vignette('#04020b', 0.82, 1100); beam(s.cx, 0, s.cy, '#ffe9a8', 800); after(180, () => { ring(s.cx, s.cy, 24, 200, '#ffe9a8', 700, 0, 5, true); rays(s.cx, s.cy, '#fff2c4', 14, 130, 4); sparks(s, '#fff2c4', 22, true); }); return 900; },

};
export function playFx(kind, srcEl, tgtEls) {
  if (!layer || !srcEl) return 300;
  try { const s = rel(srcEl); const T = (tgtEls || []).filter(Boolean).map(rel); const fn = KINDS[kind]; if (!fn) return 250; if (!T.length && !/^(wall|wind|song|vines|bloom|drops|geyser|ult|bossintro)/.test(kind)) return 250; return fn(s, T.length ? T : [s]); }
  catch (e) { console.warn('[fx]', kind, e); return 250; }
}
export { shake as shakeScreen, flash as flashScreen };

// Esplosione di scintille dentro un contenitore (usata sull'eroe nella schermata Eroe)
export function burstAt(container, color = '#ffe3a0', n = 16) {
  if (!container || !container.animate) return;
  const r = container.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i'); const a = Math.random() * Math.PI * 2; const dist = 30 + Math.random() * 90; const sz = 3 + Math.random() * 6;
    Object.assign(d.style, { position: 'absolute', left: '50%', top: '55%', width: `${sz}px`, height: `${sz}px`, borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}`, pointerEvents: 'none', zIndex: 6, opacity: 0 });
    container.appendChild(d);
    d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist - 20}px) scale(.3)`, opacity: 0 }], { duration: 500 + Math.random() * 400, easing: 'ease-out' }).onfinish = () => d.remove();
  }
  const ringEl = document.createElement('i');
  Object.assign(ringEl.style, { position: 'absolute', left: '50%', top: '55%', width: '30px', height: '30px', marginLeft: '-15px', marginTop: '-15px', borderRadius: '50%', border: `3px solid ${color}`, boxShadow: `0 0 16px ${color}`, pointerEvents: 'none', zIndex: 6 });
  container.appendChild(ringEl);
  ringEl.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(7)', opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => ringEl.remove();
}
