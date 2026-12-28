// Punti statistica (v0.7): non si guadagnano più con i livelli, si COMPRANO con l'oro.
// Ogni punto costa più del precedente nella stessa statistica e più sali di livello. I punti "gratuiti" (banca) arrivano dai vecchi salvataggi.
import { STAT_KEYS, STAT_INFO } from '../data/stats.js';
import { SUBCLASSES } from '../data/classes.js';
import { computeStats } from './stats.js';
import { xpToNext } from './progression.js';
import { emptyAlloc } from '../core/storage.js';
export { emptyAlloc };
export const REFUND_PCT = 0.5; // reset: restituisce il 50% dell'oro speso
export const sumAlloc = (a) => STAT_KEYS.reduce((s, k) => s + (a[k] || 0), 0);
export const mergeAlloc = (a, b) => Object.fromEntries(STAT_KEYS.map((k) => [k, (a[k] || 0) + (b[k] || 0)]));
// Oro che un giocatore ottiene in media per salire di un livello (cresce con le zone)
export const goldPerLevel = (level) => Math.round(xpToNext(level) * (1 + 5.25 * Math.min(1, (level - 1) / 90)));
export const pointCost = (level, n) => Math.max(1, Math.ceil(goldPerLevel(level) / 6 / Math.pow(1 + (0.75 * (level - 1)) / 30, 1.5) * Math.pow(1 + n / 30, 1.5)));
export const freePoints = (player) => player.freePoints || 0;
export const availablePoints = freePoints; // compatibilità: i punti "da distribuire" sono quelli gratuiti
// Piano di spesa per una bozza di punti: la banca gratuita copre i punti più costosi
export function draftPlan(state, draft) {
  const p = state.player; const incs = [];
  for (const k of STAT_KEYS) for (let i = 0; i < (draft[k] || 0); i++) incs.push(pointCost(p.level, (p.alloc[k] || 0) + i));
  const free = Math.min(freePoints(p), incs.length); const sorted = [...incs].sort((a, b) => b - a);
  const rawGold = incs.reduce((s, c) => s + c, 0); const covered = sorted.slice(0, free).reduce((s, c) => s + c, 0);
  return { count: incs.length, free, gold: rawGold - covered, rawGold };
}
export const nextCost = (state, draft, stat) => pointCost(state.player.level, (state.player.alloc[stat] || 0) + (draft[stat] || 0));
export function isCapped(state, stat, alloc) {
  const cap = STAT_INFO[stat].cap;
  return cap != null && computeStats(state, state.equipped, alloc).stats[stat] >= cap - 1e-9;
}
export const focusOf = (player) => SUBCLASSES[player.subclass].focus;
export function addToDraft(state, draft, stat, n) {
  let out = { ...draft };
  for (let i = 0; i < n; i++) {
    const next = { ...out, [stat]: (out[stat] || 0) + 1 };
    if (isCapped(state, stat, mergeAlloc(state.player.alloc, out))) break;
    if (draftPlan(state, next).gold > state.player.gold) break;
    out = next;
  }
  return out;
}
// Distribuzione consigliata: segue le priorità della sottoclasse finché hai oro (o punti gratuiti); maxCount limita quanti punti
export function suggestDistribution(state, maxCount = 60, draft = emptyAlloc()) {
  const p = state.player; const weights = focusOf(p); let out = { ...emptyAlloc(), ...draft }; let added = 0;
  while (added < maxCount) {
    const total = mergeAlloc(p.alloc, out); let best = null; let bestScore = -1;
    for (const k of Object.keys(weights)) {
      if (isCapped(state, k, total)) continue;
      const score = weights[k] / (total[k] + 1);
      if (score > bestScore) { bestScore = score; best = k; }
    }
    if (!best) break;
    const next = { ...out, [best]: out[best] + 1 };
    if (draftPlan(state, next).gold > p.gold) break;
    out = next; added += 1;
  }
  return out;
}
export const respecRefund = (player) => Math.floor((player.statSpent || 0) * REFUND_PCT);
// Conferma l'acquisto di una bozza (restituisce l'oro speso)
export function buyDraft(state, draft) {
  const plan = draftPlan(state, draft); const p = state.player;
  if (!plan.count) return { error: 'Nessun punto scelto' };
  if (plan.gold > p.gold) return { error: 'Oro insufficiente' };
  p.gold -= plan.gold; p.statSpent = (p.statSpent || 0) + plan.gold; p.freePoints = freePoints(p) - plan.free; p.freeAllocated = (p.freeAllocated || 0) + plan.free;
  for (const k of STAT_KEYS) p.alloc[k] = (p.alloc[k] || 0) + (draft[k] || 0);
  return { ok: true, gold: plan.gold, count: plan.count, free: plan.free };
}
export function respec(state) {
  const p = state.player; const refund = respecRefund(p);
  p.gold += refund; p.freePoints = freePoints(p) + (p.freeAllocated || 0); p.freeAllocated = 0; p.statSpent = 0; p.alloc = emptyAlloc();
  return { ok: true, refund };
}
