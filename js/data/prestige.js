// Rinascita (prestigio) e albero delle Stelle (v0.9).
// Al livello massimo puoi rinascere: torni al livello 1 ma ottieni Stelle da spendere in bonus permanenti. I nemici diventano più forti a ogni giro.
export const REBIRTH_LEVEL = 100;
export const RING_STEP = 0.12;          // vita e attacco dei nemici +12% per ogni Rinascita già compiuta
export const KEEP_PICK = 2;             // oggetti (oltre ai Mitici) che puoi portare con te
export const TREE = [
  { id: 'sag', name: 'Saggezza', icon: 'book', per: 4, key: 'xpPct', unit: '% esperienza', desc: 'Più esperienza da ogni fonte.' },
  { id: 'ore', name: 'Fortuna dell’Oro', icon: 'coin', per: 5, key: 'goldPct', unit: '% oro', desc: 'Più oro da missioni, boss e dungeon.' },
  { id: 'vig', name: 'Vigore', icon: 'VIT', per: 2, key: 'pctVIT', unit: '% Vita', desc: 'Vita base permanente.' },
  { id: 'pot', name: 'Potenza', icon: 'ATK', per: 2, key: 'pctATK', unit: '% Attacco', desc: 'Attacco permanente.' },
  { id: 'tem', name: 'Tempra', icon: 'DEF', per: 2, key: 'pctDEF', unit: '% Difesa', desc: 'Difesa permanente.' },
  { id: 'min', name: 'Maestria mineraria', icon: 'gem', per: 6, key: 'mineOut', unit: '% pietre estratte', desc: 'Più pietre e minerale dalla miniera; ogni 2 livelli la miniera riparte da un livello più alto.' },
  { id: 'mat', name: 'Cacciatore di materiali', icon: 'bag', per: 5, key: 'matPct', unit: '% materiali', desc: 'Più materiali da missioni e boss.' },
  { id: 'ben', name: 'Benedizione', icon: 'FOR', per: 4, key: 'flatFOR', unit: ' Fortuna', desc: 'Fortuna permanente: bottino più raro.' },
];
export const TREE_MAP = Object.fromEntries(TREE.map((t) => [t.id, t]));
export const TREE_MAX = 10;
export const treeCost = (n) => Math.ceil(10 * (1 + 0.6 * n));   // costo per passare dal livello n a n+1
export const mineStartLevel = (lv) => 1 + Math.floor(lv / 2);
// Stelle ottenute rinascendo
export function starFormula({ bossBest, portals, tower, mythics, count }) {
  return Math.max(10, 15 + 2 * bossBest + 4 * portals + Math.floor(tower / 2) + 3 * mythics + 5 * count);
}

// ---- Ascesa (v0.10): chi rinasce è un "pro player" e lo mostra ovunque con un emblema, un numero romano e una cornice dorata ----
export const ASC_TIERS = [
  { from: 1, img: 'asc_1', name: 'Ascendente', color: '#c08a4a' },
  { from: 2, img: 'asc_2', name: 'Argentato', color: '#cfd8e6' },
  { from: 3, img: 'asc_3', name: 'Dorato', color: '#f0cf7e' },
  { from: 5, img: 'asc_4', name: 'Platino', color: '#fff2c4' },
  { from: 7, img: 'asc_5', name: 'Cosmico', color: '#7fb8ff' },
  { from: 10, img: 'asc_6', name: 'Fenice', color: '#ffb36b' },
];
export const ascTier = (n) => [...ASC_TIERS].reverse().find((t) => n >= t.from) || null;
export const ascImage = (n) => { const t = ascTier(n); return t ? `assets/ascension/${t.img}.webp` : null; };
export function roman(n) {
  const R = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = ''; let x = Math.max(0, Math.floor(n)); for (const [v, s] of R) while (x >= v) { out += s; x -= v; } return out;
}
export const nextTierAt = (n) => { const t = ASC_TIERS.find((x) => x.from > n); return t ? t.from : null; };

// ---- Equipaggiamento Ascesi e armi firma: dove e quanto spesso arrivano (v0.12) ----
export const ASC_DROP = { bossMinChallenge: 4, bossBase: 0.08, bossPerLevel: 0.02, bossMax: 0.3, dungeonMinPortal: 3, dungeonRepeat: 0.12, towerBoss: 0.2 };
export const SIG_DROP = { bossMinChallenge: 6, bossBase: 0.06, bossPerLevel: 0.015, bossMax: 0.2, dungeonFirstPortals: [5, 10], dungeonRepeat: 0.05, towerEvery: 25, towerChance: 0.35 };
