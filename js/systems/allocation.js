// Punti statistica: quanti ne hai, come distribuirli, consigli per la tua build e azzeramento
import { POINTS_PER_LEVEL, STAT_KEYS, STAT_INFO } from '../data/stats.js';
import { SUBCLASSES } from '../data/classes.js';
import { computeStats } from './stats.js';
import { emptyAlloc } from '../core/storage.js';
export { emptyAlloc };
export const sumAlloc = (a) => STAT_KEYS.reduce((s, k) => s + (a[k] || 0), 0);
export const totalPoints = (level) => Math.max(0, (level - 1) * POINTS_PER_LEVEL);
export const availablePoints = (player) => Math.max(0, totalPoints(player.level) - sumAlloc(player.alloc || {}));
export const mergeAlloc = (a, b) => Object.fromEntries(STAT_KEYS.map((k) => [k, (a[k] || 0) + (b[k] || 0)]));
export const respecCost = (player) => (player.respecFree ? 0 : 40 * player.level);
export function isCapped(state, stat, alloc) {
  const cap = STAT_INFO[stat].cap;
  return cap != null && computeStats(state, state.equipped, alloc).stats[stat] >= cap - 1e-9;
}
export const focusOf = (player) => SUBCLASSES[player.subclass].focus;
// Distribuisce "count" punti seguendo il consiglio della sottoclasse (metodo d'Hondt), saltando le statistiche già al massimo
export function suggestDistribution(state, count, draft) {
  const p = state.player; const weights = focusOf(p); const out = { ...emptyAlloc(), ...draft };
  for (let i = 0; i < count; i++) {
    const total = mergeAlloc(p.alloc, out); let best = null; let bestScore = -1;
    for (const k of Object.keys(weights)) {
      if (isCapped(state, k, total)) continue;
      const score = weights[k] / (total[k] + 1);
      if (score > bestScore) { bestScore = score; best = k; }
    }
    if (!best) break;
    out[best] += 1;
  }
  return out;
}
export function addToDraft(state, draft, stat, n, available) {
  const out = { ...draft };
  for (let i = 0; i < n; i++) {
    if (available - sumAlloc(out) <= 0) break;
    if (isCapped(state, stat, mergeAlloc(state.player.alloc, out))) break;
    out[stat] += 1;
  }
  return out;
}
