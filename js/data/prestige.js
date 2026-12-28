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
