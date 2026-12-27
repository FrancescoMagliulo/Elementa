// Disegni delle armi (vettoriali). I gradienti (g-steel, g-gold...) sono definiti in index.html.
// I dettagli "magici" prendono il colore della rarità (--rc).
// In futuro questi disegni potranno essere sostituiti da illustrazioni: basta restituire un <img> in weaponArt().

const G = 'fill="url(#g-gold)" stroke="#5c4113" stroke-width=".7"';
const S = 'fill="url(#g-steel)" stroke="#2a2f3d" stroke-width=".8"';
const W = 'fill="url(#g-wood)"';
const RUNE = 'stroke="var(--rc)" stroke-width="1.6" stroke-linecap="round" fill="none"';

const ART = {
  spada: `<g transform="rotate(42 32 32)">
    <path d="M32 3 L36.6 9 V41 H27.4 V9 Z" ${S}/>
    <path d="M32 7 V39" stroke="#3a4153" stroke-width="1.1" opacity=".55"/>
    <path d="M32 12 V16 M32 20 V23 M32 27 V32" ${RUNE}/>
    <path d="M19 41 Q32 36 45 41 V45 H19 Z" ${G}/>
    <circle cx="19.5" cy="43" r="2" ${G}/><circle cx="44.5" cy="43" r="2" ${G}/>
    <rect x="29.8" y="45" width="4.4" height="10" rx="1.2" ${W}/>
    <circle cx="32" cy="57.5" r="3" ${G}/>
  </g>`,
  ascia: `<g transform="rotate(-36 32 32)">
    <rect x="30" y="5" width="4" height="55" rx="1.5" ${W}/>
    <path d="M30 10 C18 4 5 10 5 21 C5 31 17 36 30 32 Z" ${S}/>
    <path d="M34 10 C46 4 59 10 59 21 C59 31 47 36 34 32 Z" ${S}/>
    <path d="M9 21 C12 14 21 12 28 15 M55 21 C52 14 43 12 36 15" stroke="#fff" stroke-opacity=".55" stroke-width="1" fill="none"/>
    <rect x="28" y="8" width="8" height="3.2" rx="1" ${G}/><rect x="28" y="30" width="8" height="3.2" rx="1" ${G}/>
    <path d="M32 14 V28" ${RUNE}/>
    <path d="M30 42 H34 M30 46 H34 M30 50 H34" stroke="#150d08" stroke-opacity=".6"/>
    <circle cx="32" cy="61" r="2.2" ${G}/>
  </g>`,
  falcione: `<g transform="rotate(18 32 32)">
    <path d="M29.5 45 C22 30 26 12 47 3 C41 14 41 30 36.5 45 Z" ${S}/>
    <path d="M31 43 C26 30 29 15 44 5.5" stroke="#fff" stroke-opacity=".6" stroke-width="1" fill="none"/>
    <path d="M31 38 L33 34 M33 30 L35 26 M36 22 L38 18" ${RUNE}/>
    <rect x="25" y="45" width="15" height="3.6" rx="1.4" ${G}/>
    <rect x="30" y="48.6" width="4.6" height="9.5" rx="1.4" ${W}/>
    <circle cx="32.3" cy="60.5" r="2.8" ${G}/>
  </g>`,
  martello: `<g transform="rotate(40 32 32)">
    <rect x="30" y="14" width="4" height="47" rx="1.5" ${W}/>
    <rect x="13" y="4" width="38" height="18" rx="3" fill="url(#g-iron)" stroke="#12141b" stroke-width=".9"/>
    <rect x="13" y="4" width="7" height="18" rx="2" ${G}/><rect x="44" y="4" width="7" height="18" rx="2" ${G}/>
    <path d="M26 13 H38 M32 8 V18" ${RUNE}/>
    <path d="M30 42 H34 M30 46 H34 M30 50 H34" stroke="#150d08" stroke-opacity=".6"/>
    <circle cx="32" cy="62" r="2.2" ${G}/>
  </g>`,
  bastone: `<g transform="rotate(24 32 32)">
    <circle cx="32" cy="12" r="12" fill="var(--rc)" opacity=".16"/>
    <path d="M31.5 62 C29 49 35 41 31 29 C28 21 34 16 32 11" stroke="url(#g-wood)" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    <path d="M23 12 Q25 25 32 26 Q39 25 41 12" stroke="url(#g-gold)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M32 2 L38.5 12 L32 23 L25.5 12 Z" fill="var(--rc)" stroke="#fff" stroke-opacity=".75" stroke-width=".8"/>
    <path d="M32 2 L38.5 12 L32 12 Z" fill="#fff" opacity=".35"/>
    <rect x="29.4" y="38" width="5" height="2.6" rx="1" ${G}/>
  </g>`,
  pugnale: `<g transform="rotate(40 32 32) translate(0 -2)">
    <path d="M32 8 L36.2 16 V38 H27.8 V16 Z" ${S}/>
    <path d="M32 11 V36" stroke="#3a4153" stroke-width="1" opacity=".55"/>
    <path d="M32 17 V25" ${RUNE}/>
    <path d="M22 38 Q32 33 42 38 V41.8 H22 Z" ${G}/>
    <rect x="29.6" y="41.8" width="4.8" height="10" rx="1.5" ${W}/>
    <path d="M29.6 44.5 H34.4 M29.6 47.5 H34.4" stroke="#e8c26a" stroke-width=".9"/>
    <circle cx="32" cy="54.5" r="3" ${G}/>
  </g>`,
  lancia: `<g transform="rotate(45 32 32)">
    <rect x="30.8" y="15" width="2.4" height="48" rx="1" ${W}/>
    <path d="M32 0 L38.4 13.5 L32 19.5 L25.6 13.5 Z" ${S}/>
    <path d="M32 3 V16" ${RUNE}/>
    <path d="M27.6 19.5 H36.4 L34.6 23 H29.4 Z" ${G}/>
    <path d="M32 23 Q26 29 27.5 37 M32 23 Q38 29 36.5 37" stroke="var(--rc)" fill="none" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="29.6" y="58" width="4.8" height="5" rx="1.4" ${G}/>
  </g>`,
  arco: `<g>
    <path d="M47 4 C17 12 17 52 47 60" fill="none" stroke="url(#g-wood)" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M47 4 C17 12 17 52 47 60" fill="none" stroke="url(#g-gold)" stroke-width="1" stroke-dasharray="3 5" opacity=".9"/>
    <path d="M47 4 L47 60" stroke="var(--rc)" stroke-width="1.2"/>
    <rect x="22.4" y="26" width="5.2" height="12" rx="2" ${G}/>
    <circle cx="47" cy="4" r="2.4" ${G}/><circle cx="47" cy="60" r="2.4" ${G}/>
    <path d="M30 32 L52 32 M52 32 L48 28.5 M52 32 L48 35.5" stroke="#cfd6e4" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>
  </g>`,
};

// "Martello da Guerra" prima di "Martello", ecc.
const NAMES = [
  ['Martello da Guerra', 'martello'], ['Falcione', 'falcione'], ['Pugnale', 'pugnale'],
  ['Bastone', 'bastone'], ['Spada', 'spada'], ['Ascia', 'ascia'], ['Lancia', 'lancia'], ['Arco', 'arco'],
  ['Lama', 'spada'], // vecchio nome (salvataggi della v0.1)
];

export function weaponKind(item) {
  if (!item || item.slot !== 'arma') return null;
  for (const [n, k] of NAMES) if (item.name.startsWith(n)) return k;
  return null;
}

export const weaponArt = (kind) =>
  `<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${ART[kind] || ''}</svg>`;
