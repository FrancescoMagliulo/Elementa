// Cavalcature (v0.11): uovo, schiusa a timer, livelli ed esperienza, nutrimento con l'oro, bonus permanenti e abilità di battaglia
import { MOUNTS, EGG_LEVEL, HATCH_MIN, MOUNT_MAX, mountStage, mountXpNeed, MOUNT_XP_SHARE, OTHER_SHARE, FEED_SHARE, feedCost, NEW_EGG, NEW_EGG_MIN_LEVEL, mountBonus, mountCombat } from '../data/mounts.js';
import { trackMax } from './track.js';
export { MOUNT_MAX };
export const mountOf = (state) => (state.mounts.active ? state.mounts.owned[state.mounts.active] : null);
export const isEgg = (m) => !m || !(m.lv >= 1);
// Vecchi salvataggi (v0.5-v0.10): la cavalcatura aveva solo uno stadio (1-3) comprato con oro e materiali. La si converte in un livello equivalente.
export function fixMount(m) {
  if (!m) return m;
  if (m.lv === undefined) {
    if (m.stage >= 1) { m.lv = [1, 12, 24][Math.min(3, m.stage) - 1]; m.xp = 0; } else { m.lv = 0; m.xp = 0; }
  }
  m.stage = m.lv >= 1 ? mountStage(m.lv) : 0; if (m.xp === undefined) m.xp = 0;
  return m;
}
export function fixMounts(state) { for (const m of Object.values((state.mounts && state.mounts.owned) || {})) fixMount(m); }
export const mountLv = (state, el) => (state.mounts.owned[el] && state.mounts.owned[el].lv) || 0;
export function mountMods(state) {
  const m = mountOf(state); if (isEgg(m)) return {};
  return mountBonus(state.mounts.active, m.lv);
}
export function mountFx(state) { const m = mountOf(state); return isEgg(m) ? null : mountCombat(state.mounts.active, m.lv); }
export const canClaimFirstEgg = (state) => state.player.level >= EGG_LEVEL && !Object.keys(state.mounts.owned).length;
function newEgg(state, element, now) {
  state.mounts.owned[element] = { stage: 0, lv: 0, xp: 0, hatchStart: now, dur: Math.max(300, (HATCH_MIN * 60000) / (state.settings.timeScale || 1)) };
  if (!state.mounts.active) state.mounts.active = element;
}
export function claimFirstEgg(state, now = Date.now()) {
  if (!canClaimFirstEgg(state)) return { error: 'Non disponibile' };
  newEgg(state, state.player.element, now); return { ok: true };
}
export function hatchStatus(state, element, now = Date.now()) {
  const m = state.mounts.owned[element]; if (!m || !isEgg(m)) return null;
  const el = Math.max(0, now - m.hatchStart); return { pct: Math.min(1, el / m.dur), remaining: Math.max(0, m.dur - el), ready: el >= m.dur };
}
export function hatch(state, element, now = Date.now()) {
  const st = hatchStatus(state, element, now); if (!st || !st.ready) return { error: 'Non è ancora pronto' };
  const m = state.mounts.owned[element]; m.lv = 1; m.xp = 0; fixMount(m); trackMax(state, 'mountStage', m.stage); trackMax(state, 'mountLevel', 1); return { ok: true };
}
// ---- esperienza e livelli ----
export function addMountXp(state, element, amount) {
  const m = state.mounts.owned[element]; if (isEgg(m) || m.lv >= MOUNT_MAX) return 0;
  m.xp += amount; let up = 0;
  while (m.lv < MOUNT_MAX && m.xp >= mountXpNeed(m.lv)) { m.xp -= mountXpNeed(m.lv); m.lv += 1; up += 1; }
  if (m.lv >= MOUNT_MAX) m.xp = 0;
  m.stage = mountStage(m.lv); trackMax(state, 'mountStage', m.stage); trackMax(state, 'mountLevel', m.lv); return up;
}
// Una quota dell'esperienza guadagnata dall'eroe va alle cavalcature (tutta alla attiva, il 30% alle altre)
export function gainMountXp(state, heroXp) {
  let ups = 0;
  for (const [el, m] of Object.entries(state.mounts.owned)) {
    if (isEgg(m)) continue; const share = state.mounts.active === el ? MOUNT_XP_SHARE : MOUNT_XP_SHARE * OTHER_SHARE;
    const u = addMountXp(state, el, heroXp * share); if (state.mounts.active === el) ups += u;
  }
  return ups;
}
export function feedInfo(state, element) {
  const m = state.mounts.owned[element]; if (isEgg(m)) return null; if (m.lv >= MOUNT_MAX) return { max: true };
  const gold = feedCost(m.lv); const xp = Math.round(mountXpNeed(m.lv) * FEED_SHARE);
  return { gold, xp, ok: state.player.gold >= gold, reason: state.player.gold >= gold ? '' : 'Oro insufficiente' };
}
export function feed(state, element) {
  const i = feedInfo(state, element); if (!i) return { error: 'Non disponibile' }; if (i.max) return { error: 'È già al livello massimo' }; if (!i.ok) return { error: i.reason };
  state.player.gold -= i.gold; const up = addMountXp(state, element, i.xp); return { ok: true, xp: i.xp, up };
}
export function stageInfo(state, element) {
  const m = state.mounts.owned[element]; if (isEgg(m)) return null;
  const nextLv = [10, 20, 32, 45].find((l) => l > m.lv) || null; return { stage: m.stage, name: MOUNTS[element].stages[m.stage - 1], nextLv, nextName: nextLv ? MOUNTS[element].stages[m.stage] : null };
}
export function newEggInfo(state, element) {
  if (state.mounts.owned[element]) return { ok: false, reason: 'Già posseduta' };
  if (!Object.values(state.mounts.owned).some((m) => m.lv >= NEW_EGG_MIN_LEVEL)) return { ok: false, reason: `Porta prima una cavalcatura al livello ${NEW_EGG_MIN_LEVEL}` };
  const p = state.player; const ok = p.gold >= NEW_EGG.gold && (p.materials[NEW_EGG.matId] || 0) >= NEW_EGG.matN;
  return { ok, reason: ok ? '' : 'Risorse insufficienti', ...NEW_EGG };
}
export function buyEgg(state, element, now = Date.now()) {
  const i = newEggInfo(state, element); if (!i.ok) return { error: i.reason };
  state.player.gold -= NEW_EGG.gold; state.player.materials[NEW_EGG.matId] -= NEW_EGG.matN; newEgg(state, element, now); return { ok: true };
}
export function setActiveMount(state, element) { const m = state.mounts.owned[element]; if (m && !isEgg(m)) state.mounts.active = element; }
