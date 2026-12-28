// Compagni: reclutamento, posti attivi e creazione delle unità di combattimento
import { COMPANIONS, COMP_LEVEL_OFFSET, COMP_POWER, COMP_SLOT_LEVELS, COMP_CONTEXTS, RECRUIT, compSlots } from '../data/companions.js';
import { SUBCLASSES, abilitiesFor } from '../data/classes.js';
import { ELEMENTS } from '../data/elements.js';
import { SLOTS, PCT_STAT_KEYS } from '../data/items.js';
import { STAT_KEYS } from '../data/stats.js';
import { emptyMods, addMods, statsCore, computePower } from './stats.js';
import { trackMax } from './track.js';
export { compSlots };
// Equipaggiamento fisso: un set completo Epico al livello del compagno
function gearFlat(level) {
  const flat = Object.fromEntries(STAT_KEYS.map((k) => [k, 0]));
  for (const s of SLOTS) {
    if (s.shieldOnly) continue;
    for (const [stat, base] of Object.entries(s.base)) {
      const isPct = PCT_STAT_KEYS.includes(stat); const g = isPct ? 1 + 0.04 * (level - 1) : 1 + 0.12 * (level - 1);
      flat[stat] += base * g * 1.6;
    }
  }
  return flat;
}
function allocByFocus(sub, level) {
  const w = SUBCLASSES[sub].focus; const total = Object.values(w).reduce((a, b) => a + b, 0); const pts = (level - 1) * 4; const out = {};
  for (const [k, v] of Object.entries(w)) out[k] = Math.floor((pts * v) / total);
  return out;
}
export const companionLevel = (heroLevel) => Math.max(1, heroLevel - COMP_LEVEL_OFFSET);
export function companionStats(sub, level) {
  const mods = emptyMods(); addMods(mods, ELEMENTS[SUBCLASSES[sub].element].mods); addMods(mods, SUBCLASSES[sub].mods);
  mods.timeRed = 0; mods.craftRed = 0;
  const s = statsCore({ level, mods, flat: gearFlat(level), pts: allocByFocus(sub, level) });
  for (const k of ['VIT', 'ATK', 'DEF']) s[k] *= COMP_POWER;
  return { stats: s, mods };
}
export function companionUnit(sub, heroLevel, idx) {
  const def = COMPANIONS[sub]; const level = companionLevel(heroLevel); const { stats, mods } = companionStats(sub, level);
  return { id: `c${idx + 1}`, side: 'p', name: def.name, element: SUBCLASSES[sub].element, lvl: level, sub, look: def.look, abils: abilitiesFor(sub, level),
    maxHp: Math.round(stats.VIT), atk: stats.ATK, def: stats.DEF, vel: stats.VEL, crt: stats.CRT, crd: stats.CRD, sch: stats.SCH, fort: stats.FOR, dmgMul: 1, mods, wt: {}, st0: {}, companion: true };
}
export const contextAllowed = (ctx) => COMP_CONTEXTS.includes(ctx);
export function activeCompanions(state, ctx) {
  if (!contextAllowed(ctx) || state.player.level < COMP_SLOT_LEVELS[0]) return [];
  const n = compSlots(state.player.level);
  return state.team.active.slice(0, n).map((sub, i) => companionUnit(sub, state.player.level, i));
}
export function recruitInfo(state, sub) {
  const p = state.player; if (state.team.owned.includes(sub)) return { ok: false, reason: 'Già reclutato' };
  if (p.level < COMP_SLOT_LEVELS[0]) return { ok: false, reason: `Richiede livello ${COMP_SLOT_LEVELS[0]}` };
  if (sub === p.subclass) return { ok: false, reason: 'È la tua stessa sottoclasse' };
  if (p.gold < RECRUIT.gold || (p.materials[RECRUIT.matId] || 0) < RECRUIT.matN) return { ok: false, reason: 'Risorse insufficienti' };
  return { ok: true, reason: '' };
}
export function recruit(state, sub) {
  const i = recruitInfo(state, sub); if (!i.ok) return { error: i.reason };
  state.player.gold -= RECRUIT.gold; state.player.materials[RECRUIT.matId] -= RECRUIT.matN;
  state.team.owned.push(sub); trackMax(state, 'companions', state.team.owned.length);
  if (state.team.active.length < compSlots(state.player.level)) state.team.active.push(sub);
  return { ok: true };
}
export function toggleActive(state, sub) {
  if (!state.team.owned.includes(sub)) return { error: 'Non reclutato' };
  const i = state.team.active.indexOf(sub);
  if (i >= 0) { state.team.active.splice(i, 1); return { ok: true }; }
  if (state.team.active.length >= compSlots(state.player.level)) state.team.active.shift();
  state.team.active.push(sub); return { ok: true };
}

// Potenza di riferimento (consigliata) a un dato livello: equipaggiamento epico completo e punti ben distribuiti
export function referencePower(level) {
  const w = { VIT: 3, ATK: 3, DEF: 2, VEL: 1, CRT: 1 }; const tot = 10; const pts = (level - 1) * 4; const alloc = {};
  for (const [k, v] of Object.entries(w)) alloc[k] = Math.floor((pts * v) / tot);
  const stats = statsCore({ level, mods: emptyMods(), flat: gearFlat(level), pts: alloc });
  return computePower(stats, level);
}
