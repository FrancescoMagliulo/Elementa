// Imprese permanenti e obiettivi giornalieri
import { ACHIEVEMENTS, ACH_REWARD, DAILY_POOL, DAILY_REWARD, DAILY_BONUS } from '../data/achievements.js';
import { today } from '../core/format.js';
import { counter } from './track.js';
import { overallPct } from './archive.js';
import { xpToNext, addXp } from './progression.js';
export function achValue(state, key) {
  switch (key) {
    case 'level': return state.player.level;
    case 'archivePct': return overallPct(state);
    case 'companions': return state.team.owned.length;
    case 'rebirths': return state.rebirth ? state.rebirth.count : 0;
    case 'mountStage': return Math.max(0, ...Object.values(state.mounts.owned).map((m) => m.stage));
    default: return counter(state, key);
  }
}
export function achStatus(state, a) {
  const value = achValue(state, a.key); const claimed = state.track.ach[a.id] || 0; const done = claimed >= a.tiers.length;
  const target = done ? a.tiers[a.tiers.length - 1] : a.tiers[claimed];
  return { value, claimed, done, target, claimable: !done && value >= target, pct: Math.min(1, value / target) };
}
export function claimAch(state, id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id); if (!a) return { error: 'Impresa non trovata' };
  const st = achStatus(state, a); if (!st.claimable) return { error: 'Non ancora raggiunta' };
  const r = ACH_REWARD[st.claimed]; const xp = Math.round(xpToNext(state.player.level) * r.xp);
  state.player.gold += r.gold; const lv = xp ? addXp(state.player, xp) : 0; state.track.ach[id] = st.claimed + 1;
  return { ok: true, gold: r.gold, xp, levelUps: lv, tier: st.claimed + 1 };
}
export const achClaimable = (state) => ACHIEVEMENTS.filter((a) => achStatus(state, a).claimable).length;
// ---- obiettivi giornalieri ----
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
export function ensureDaily(state) {
  const date = today(); if (state.track.daily && state.track.daily.date === date) return state.track.daily;
  const rnd = seeded(date + (state.player ? state.player.name : '')); const pool = [...DAILY_POOL]; const tasks = [];
  while (tasks.length < 3 && pool.length) { const t = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; tasks.push({ id: t.id, text: t.text, key: t.key, n: t.n, base: counter(state, t.key), claimed: false }); }
  state.track.daily = { date, tasks, bonusClaimed: false }; return state.track.daily;
}
export const dailyProgress = (state, t) => Math.max(0, Math.min(t.n, counter(state, t.key) - t.base));
export const dailyDone = (state, t) => dailyProgress(state, t) >= t.n;
export function claimDaily(state, idx) {
  const d = ensureDaily(state); const t = d.tasks[idx]; if (!t || t.claimed || !dailyDone(state, t)) return { error: 'Non ancora completato' };
  const r = DAILY_REWARD(state.player.level); const xp = Math.round(xpToNext(state.player.level) * r.xp);
  state.player.gold += r.gold; const lv = addXp(state.player, xp); t.claimed = true; return { ok: true, gold: r.gold, xp, levelUps: lv };
}
export function claimDailyBonus(state) {
  const d = ensureDaily(state); if (d.bonusClaimed || !d.tasks.every((t) => t.claimed)) return { error: 'Completa e riscuoti tutti gli obiettivi' };
  const r = DAILY_BONUS(state.player.level); const xp = Math.round(xpToNext(state.player.level) * r.xp);
  state.player.gold += r.gold; const lv = addXp(state.player, xp); d.bonusClaimed = true; return { ok: true, gold: r.gold, xp, levelUps: lv };
}
export const dailyClaimable = (state) => { const d = ensureDaily(state); return d.tasks.filter((t) => !t.claimed && dailyDone(state, t)).length + (!d.bonusClaimed && d.tasks.every((t) => t.claimed) ? 1 : 0); };
export const featsBadge = (state) => achClaimable(state) + dailyClaimable(state);
