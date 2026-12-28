// Miniera e pietre (v0.9). 8 pietre (una per statistica) in 8 gradi. Si estraggono nella Miniera (livelli 1-20), si fondono 3 → 1 (possono fallire:
// le pietre usate si perdono) e si incastonano negli oggetti (0-3 incavi). Peso "medio": con tutti gli incavi a grado 8 la forza totale sale di circa +50%.
export const MINE_UNLOCK_LEVEL = 40;
export const MINE_MAX = 20;
export const GRADES = 8;
export const SOCKETS_BY_RARITY = { comune: 0, non_comune: 1, raro: 1, epico: 2, leggendario: 3, mitico: 3, ascesi: 4 };
export const SOCKETS_MAX = 3;                       // massimo normale; gli oggetti Ascesi arrivano a 4
export const socketCap = (item) => (item && item.rarity === 'ascesi' ? 4 : SOCKETS_MAX);
// Valore di una pietra per grado (indice = grado − 1): percentuale per ATK/VIT/DEF, ridotta per VEL; valori fissi per le altre statistiche
export const PCT_G = [0.6, 1.3, 2.1, 3.0, 4.0, 4.8, 5.4, 6.1];
export const STONES = [
  { id: 'rubino', name: 'Rubino', stat: 'ATK', color: '#e0334a', shape: 'round', text: (g) => `+${fmt(PCT_G[g - 1])}% Attacco`, mods: (g) => ({ pctATK: PCT_G[g - 1] }) },
  { id: 'smeraldo', name: 'Smeraldo', stat: 'VIT', color: '#2fbf6a', shape: 'square', text: (g) => `+${fmt(PCT_G[g - 1])}% Vita`, mods: (g) => ({ pctVIT: PCT_G[g - 1] }) },
  { id: 'zaffiro', name: 'Zaffiro', stat: 'DEF', color: '#3b7be0', shape: 'drop', text: (g) => `+${fmt(PCT_G[g - 1])}% Difesa`, mods: (g) => ({ pctDEF: PCT_G[g - 1] }) },
  { id: 'topazio', name: 'Topazio', stat: 'VEL', color: '#f0c43c', shape: 'hex', text: (g) => `+${fmt(PCT_G[g - 1] * 0.7)}% Velocità`, mods: (g) => ({ pctVEL: PCT_G[g - 1] * 0.7 }) },
  { id: 'ametista', name: 'Ametista', stat: 'CRT', color: '#6a5be0', shape: 'oval', text: (g) => `+${Math.round(g * 5)} valore Critico`, mods: (g) => ({ flatCRT: g * 0.5 }) },
  { id: 'opale', name: 'Opale', stat: 'CRD', color: '#cfe8f5', shape: 'cab', text: (g) => `+${fmt(g * 2.5)}% Danno critico`, mods: (g) => ({ flatCRD: g * 2.5 }) },
  { id: 'acquamarina', name: 'Acquamarina', stat: 'SCH', color: '#38c7d6', shape: 'pear', text: (g) => `+${Math.round(g * 4)} valore Schivata`, mods: (g) => ({ flatSCH: g * 0.4 }) },
  { id: 'ambra', name: 'Ambra', stat: 'FOR', color: '#f08a2c', shape: 'oct', text: (g) => `+${g * 3} Fortuna`, mods: (g) => ({ flatFOR: g * 3 }) },
];
export const STONE_MAP = Object.fromEntries(STONES.map((s) => [s.id, s]));
export const GRADE_NAMES = ['Grezza', 'Scheggiata', 'Pulita', 'Tagliata', 'Raffinata', 'Pura', 'Perfetta', 'Leggendaria'];
const fmt = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
export const stoneKey = (id, g) => `${id}:${g}`;
export const parseKey = (k) => { const [id, g] = k.split(':'); return { id, g: Number(g) }; };
// Statistiche della pietra incastonata (stringa) e bonus totali di un oggetto (già scalati dal fattore di livello dell'oggetto)
export function gemMods(item, factor = 1) {
  const out = {};
  for (const gem of item.gems || []) { if (!gem) continue; const s = STONE_MAP[gem.t]; if (!s) continue; for (const [k, v] of Object.entries(s.mods(gem.g))) out[k] = (out[k] || 0) + v * factor; }
  return out;
}
export const socketMax = (item) => Math.min(socketCap(item), item.sockets || 0);
// ---- Miniera ----
export const MINE = {
  perHour: (lv) => 10 + 2 * lv,                    // pietre all'ora
  mineralPerHour: (lv) => 6 + 2 * lv,              // minerale all'ora (serve a potenziare la miniera)
  capHours: (lv) => 6 + 0.5 * lv,                  // ore massime accumulabili
  gradeChances: (lv) => ({ g3: Math.min(0.1, 0.005 * lv), g2: Math.min(0.4, 0.02 * lv) }),
  focusShare: 0.7,                                 // quota di pietre del tipo scelto (il resto è casuale)
  upgradeGold: (lv) => Math.round(25000 * lv * lv),   // costo per passare dal livello lv a lv+1
  upgradeMineral: (lv) => Math.round(40 * Math.pow(lv, 1.35)),
};
// Fusione: 3 pietre uguali → 1 di grado superiore. Chance di base per il grado di destinazione 2..8, più il livello della miniera.
export const FUSE_BASE = [0.95, 0.85, 0.72, 0.58, 0.45, 0.32, 0.22];
export const fuseChance = (g, mineLv) => Math.min(0.97, FUSE_BASE[g - 1] + 0.01 * mineLv);
export const fuseCost = (g) => 2000 * g * g;
export const SOCKET_COST = (item, n) => Math.round(4000 * (1 + item.ilvl / 10) * Math.pow(2, n));   // forare un nuovo incavo (n = incavi attuali)
export const removeCost = (g) => 1500 * g * g;       // togliere una pietra (torna in magazzino)

// ---- Scavi a tempo (v0.10) ----
// Scegli la veia (profondità), la pietra su cui puntare e la durata. A fine scavo ritiri il bottino (anche se eri via). Più slot di scavo ai livelli 8 e 15.
// La produzione passiva della miniera ("filone") resta ma vale solo PASSIVE_SHARE: l'attività principale sono gli scavi.
export const PASSIVE_SHARE = 0.35;
export const DIG_SLOT_LEVELS = [1, 8, 15];
export const DIG_DURATIONS = [
  { id: 'breve', name: 'Breve', mins: 30, eff: 0.8 },
  { id: 'media', name: 'Media', mins: 120, eff: 1.0 },
  { id: 'lunga', name: 'Lunga', mins: 480, eff: 1.3 },
];
export const DIG_DEPTHS = [
  { id: 'sup', name: 'Vena superficiale', img: 'dig_superficiale', unlock: 1, stoneMul: 1, baseGrade: 1, costMul: 1, mineralMul: 1, desc: 'Tante pietre, di grado basso.' },
  { id: 'prof', name: 'Vena profonda', img: 'dig_profondo', unlock: 5, stoneMul: 0.35, baseGrade: 2, costMul: 2.5, mineralMul: 1.3, desc: 'Meno pietre, ma di grado più alto.' },
  { id: 'abis', name: 'Vena abissale', img: 'dig_abissale', unlock: 12, stoneMul: 0.12, baseGrade: 3, costMul: 6, mineralMul: 1.6, desc: 'Poche pietre, di grado molto alto.' },
];
export const DIG_DEPTH_MAP = Object.fromEntries(DIG_DEPTHS.map((d) => [d.id, d]));
export const DIG_DUR_MAP = Object.fromEntries(DIG_DURATIONS.map((d) => [d.id, d]));
export const DIG_FOCUS = 0.85;                                    // quota di pietre del tipo scelto
export const digSlots = (lv) => DIG_SLOT_LEVELS.filter((l) => lv >= l).length;
export const digUpgradeChance = (lv) => Math.min(0.5, 0.015 * lv);  // ogni pietra può salire di grado (fino a 2 volte)
export const digCost = (lv, hours, depth) => Math.round(1500 * (1 + lv) * Math.pow(hours, 0.8) * depth.costMul);
export const digStones = (lv, hours, depth, eff, mult = 1) => Math.max(1, Math.round(hours * MINE.perHour(lv) * depth.stoneMul * eff * mult));
export const digMineral = (lv, hours, depth, eff, mult = 1) => Math.max(1, Math.round(hours * MINE.mineralPerHour(lv) * depth.mineralMul * eff * mult));
