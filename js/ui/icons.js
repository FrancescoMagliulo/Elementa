// Icone SVG (stile a linea)
const svg = (body, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const PATHS = {
  // slot
  arma: '<path d="M20 4 9 15M7 13l4 4M9 15l-5 5M20 4v5M20 4h-5"/>',
  elmo: '<path d="M5 15a7 7 0 0 1 14 0v5H5z"/><path d="M5 15h14M12 8v7"/>',
  armatura: '<path d="M8 4 4 7v5l3 1v7h10v-7l3-1V7l-4-3-2 2h-4z"/>',
  guanti: '<path d="M7 20v-6L5 9l2-1 2 3V5h2v6V4h2v7V5h2v7V7h2v8l-2 5z"/>',
  stivali: '<path d="M8 4h6v8l5 3v5H5v-4l3-1z"/><path d="M8 9h6"/>',
  amuleto: '<path d="M6 3l6 8 6-8"/><circle cx="12" cy="16" r="4"/>',
  anello: '<circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
  reliquia: '<path d="M12 2l6 6-6 14L6 8z"/><path d="M6 8h12"/>',
  // elementi
  aria: '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h16a3 3 0 1 1-3 3"/><path d="M3 19h8"/>',
  terra: '<path d="M2 20 9 7l4 6 3-4 6 11z"/><path d="M7 11l2 2 2-3"/>',
  acqua: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  // statistiche
  VIT: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.5-7 10-7 10z"/>',
  ATK: '<path d="M20 4 9 15M7 13l4 4M9 15l-5 5M20 4v5M20 4h-5"/>',
  DEF: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  VEL: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
  CRT: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  CRD: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
  SCH: '<path d="M4 20c8 0 14-6 16-16-8 2-14 8-16 16zM4 20l8-8"/>',
  FOR: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>',
  // interfaccia
  hero: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  missions: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  bag: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/>',
  star: '<path d="M12 3l2.5 5.5 6 .7-4.5 4 1.3 6L12 16.5 6.7 19.2 8 13.2 3.5 9.2l6-.7z"/>',
  shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};

export const icon = (name, cls = '') => svg(PATHS[name] || '', cls);
export const slotIcon = (id) => icon(id);
export const elementIcon = (id) => icon(id);
export const statIcon = (stat) => icon(stat);
