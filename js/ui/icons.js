// Icone SVG (stile a linea)
const svg = (body, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const PATHS = {
  arma: '<path d="M20 4 9 15M7 13l4 4M9 15l-5 5M20 4v5M20 4h-5"/>',
  elmo: '<path d="M5 15a7 7 0 0 1 14 0v5H5z"/><path d="M5 15h14M12 8v7"/>',
  armatura: '<path d="M8 4 4 7v5l3 1v7h10v-7l3-1V7l-4-3-2 2h-4z"/>',
  guanti: '<path d="M7 20v-6L5 9l2-1 2 3V5h2v6V4h2v7V5h2v7V7h2v8l-2 5z"/>',
  stivali: '<path d="M8 4h6v8l5 3v5H5v-4l3-1z"/><path d="M8 9h6"/>',
  amuleto: '<path d="M6 3l6 8 6-8"/><circle cx="12" cy="16" r="4"/>',
  anello: '<circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
  reliquia: '<path d="M12 2l6 6-6 14L6 8z"/><path d="M6 8h12"/>',
  scudo: '<path d="M5 4h14v8c0 4-3 7-7 9-4-2-7-5-7-9z"/><path d="M12 4v17"/>',
  aria: '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h16a3 3 0 1 1-3 3"/><path d="M3 19h8"/>',
  terra: '<path d="M2 20 9 7l4 6 3-4 6 11z"/><path d="M7 11l2 2 2-3"/>',
  acqua: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  VIT: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.5-7 10-7 10z"/>',
  ATK: '<path d="M20 4 9 15M7 13l4 4M9 15l-5 5M20 4v5M20 4h-5"/>',
  DEF: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  VEL: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
  CRT: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  CRD: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
  SCH: '<path d="M4 20c8 0 14-6 16-16-8 2-14 8-16 16zM4 20l8-8"/>',
  FOR: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>',
  hero: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  missions: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  forge: '<path d="M3 9h13a4 4 0 0 0 5-3H9"/><path d="M7 9v3h8V9"/><path d="M9 12v4H6v3h12v-3h-3v-4"/>',
  bag: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  star: '<path d="M12 3l2.5 5.5 6 .7-4.5 4 1.3 6L12 16.5 6.7 19.2 8 13.2 3.5 9.2l6-.7z"/>',
  brush: '<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-4 2-4 4 0 2-1 3-2 4 3 1 8 0 8-5"/>',
  swords: '<path d="M4 4l9 9M4 4v4M4 4h4M20 4l-9 9M20 4v4M20 4h-4"/><path d="M7 14l3 3M17 14l-3 3M5 19l3-3M19 19l-3-3"/>',
  skull: '<path d="M12 3a8 8 0 0 0-8 8c0 3 1.5 4.5 3 5.5V20h10v-3.5c1.5-1 3-2.5 3-5.5a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M10 20v-2M14 20v-2"/>',
  paw: '<circle cx="6.5" cy="10" r="2"/><circle cx="11" cy="6.5" r="2"/><circle cx="16" cy="7" r="2"/><circle cx="19" cy="11" r="1.8"/><path d="M8 18c0-3 2-5 4.5-5s4.5 2 4.5 5c0 1.8-1.8 2.5-4.5 2.5S8 19.800 8 18z"/>',
  egg: '<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/><path d="M8 14l2-2 2 2 2-2 2 2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8M10 17h4"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  rebirth: '<path d="M12 3l2.2 5 5.3.6-4 3.6 1.2 5.3L12 14.8 7.3 17.5l1.2-5.3-4-3.6 5.3-.6z"/><path d="M12 21v-3"/>',
  pick: '<path d="M14 4l6 6-3 1-8 8-3 1 1-3 8-8z"/><path d="M4 20l4-4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
export const icon = (name, cls = '') => svg(PATHS[name] || '', cls);
export const slotIcon = (id) => icon(id);
export const elementIcon = (id) => icon(id);
export const statIcon = (stat) => icon(stat);

// Gemme disegnate in codice: forma diversa per ogni pietra, sfumatura del suo colore, faccette e riflesso. grade (1-8) = intensità del bagliore.
const SHAPES = {
  round: '12,2 19,5 22,12 19,19 12,22 5,19 2,12 5,5', square: '5,5 19,5 19,19 5,19', drop: '12,2 20,13 17,20 7,20 4,13', hex: '7,3 17,3 22,12 17,21 7,21 2,12',
  oval: '12,2 18,6 20,12 18,18 12,22 6,18 4,12 6,6', cab: '4,15 5,8 9,4 15,4 19,8 20,15 16,20 8,20', pear: '12,2 17,8 19,15 15,21 9,21 5,15 7,8', oct: '8,3 16,3 21,8 21,16 16,21 8,21 3,16 3,8',
};
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
let gemUid = 0;
// Gemma dipinta (assets/gems/gem_<pietra>.webp); l'intensità del bagliore cresce col grado. Se l'immagine manca resta la versione disegnata in codice.
export function gemIcon(stone, grade = 1, size = 28) {
  const id = `g${gemUid++}`; const pts = SHAPES[stone.shape] || SHAPES.round; const glow = 2 + grade * 1.6;
  const fb = `<svg class="gem" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(stone.color, 1.55)}"/><stop offset=".5" stop-color="${stone.color}"/><stop offset="1" stop-color="${shade(stone.color, 0.45)}"/></linearGradient></defs><polygon points="${pts}" fill="url(#${id})" stroke="${shade(stone.color, 0.35)}" stroke-width="1"/><polygon points="12,5 18,10 12,12 6,10" fill="#fff" opacity=".28"/><circle cx="8.5" cy="7.5" r="1.4" fill="#fff" opacity=".75"/></svg>`;
  return `<span class="gem-wrap" style="width:${size}px;height:${size}px;filter:drop-shadow(0 0 ${glow}px ${stone.color})" data-fb="${fb.replace(/"/g, '&quot;')}"><img class="gem" src="assets/gems/gem_${stone.id}.webp" width="${size}" height="${size}" alt="" draggable="false" onerror="this.parentNode.innerHTML=this.parentNode.dataset.fb"></span>`;
}
