// Cavalcature: uovo, schiusa a timer, evoluzione, bonus attivi
import { MOUNTS, EGG_LEVEL, HATCH_MIN, EVOLVE, NEW_EGG } from '../data/mounts.js';
import { trackMax } from './track.js';
export const MAX_STAGE = 3;
export const mountOf = (state) => (state.mounts.active ? state.mounts.owned[state.mounts.active] : null);
export function mountMods(state) {
  const m = mountOf(state); if (!m || m.stage < 1) return {};
  return MOUNTS[state.mounts.active].bonus[m.stage - 1];
}
export const canClaimFirstEgg = (state) => state.player.level >= EGG_LEVEL && !Object.keys(state.mounts.owned).length;
function newEgg(state, element, now) {
  state.mounts.owned[element] = { stage: 0, hatchStart: now, dur: Math.max(300, (HATCH_MIN * 60000) / (state.settings.timeScale || 1)) };
  if (!state.mounts.active) state.mounts.active = element;
}
export function claimFirstEgg(state, now = Date.now()) {
  if (!canClaimFirstEgg(state)) return { error: 'Non disponibile' };
  newEgg(state, state.player.element, now); return { ok: true };
}
export function hatchStatus(state, element, now = Date.now()) {
  const m = state.mounts.owned[element]; if (!m || m.stage > 0) return null;
  const el = Math.max(0, now - m.hatchStart); return { pct: Math.min(1, el / m.dur), remaining: Math.max(0, m.dur - el), ready: el >= m.dur };
}
export function hatch(state, element, now = Date.now()) {
  const st = hatchStatus(state, element, now); if (!st || !st.ready) return { error: 'Non è ancora pronto' };
  state.mounts.owned[element].stage = 1; trackMax(state, 'mountStage', 1); return { ok: true };
}
export function evolveInfo(state, element) {
  const m = state.mounts.owned[element]; if (!m || m.stage < 1 || m.stage >= MAX_STAGE) return null;
  const e = EVOLVE[m.stage + 1]; const p = state.player;
  let reason = '';
  if (p.level < e.lv) reason = `Richiede livello ${e.lv}`;
  else if (p.gold < e.gold || (p.materials[e.matId] || 0) < e.matN) reason = 'Risorse insufficienti';
  return { ...e, to: m.stage + 1, ok: !reason, reason };
}
export function evolve(state, element) {
  const e = evolveInfo(state, element); if (!e || !e.ok) return { error: e ? e.reason : 'Non disponibile' };
  state.player.gold -= e.gold; state.player.materials[e.matId] -= e.matN;
  state.mounts.owned[element].stage = e.to; trackMax(state, 'mountStage', e.to); return { ok: true, stage: e.to };
}
export function newEggInfo(state, element) {
  if (state.mounts.owned[element]) return { ok: false, reason: 'Già posseduta' };
  if (!Object.values(state.mounts.owned).some((m) => m.stage >= MAX_STAGE)) return { ok: false, reason: 'Porta prima una cavalcatura al massimo' };
  const p = state.player; const ok = p.gold >= NEW_EGG.gold && (p.materials[NEW_EGG.matId] || 0) >= NEW_EGG.matN;
  return { ok, reason: ok ? '' : 'Risorse insufficienti', ...NEW_EGG };
}
export function buyEgg(state, element, now = Date.now()) {
  const i = newEggInfo(state, element); if (!i.ok) return { error: i.reason };
  state.player.gold -= NEW_EGG.gold; state.player.materials[NEW_EGG.matId] -= NEW_EGG.matN; newEgg(state, element, now); return { ok: true };
}
export function setActiveMount(state, element) { const m = state.mounts.owned[element]; if (m && m.stage >= 1) state.mounts.active = element; }
