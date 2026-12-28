// Compagni (v0.7): scelta definitiva (max 2), equipaggiamento proprio, subentrano quando l'eroe cade.
import { COMPANIONS, COMP_LEVEL_OFFSET, COMP_POWER, COMP_SLOT_LEVELS, COMP_CONTEXTS, COMP_MAX, COMP_POINTS_PER_LEVEL, RECRUIT, compSlots } from '../data/companions.js';
import { SUBCLASSES, abilitiesFor } from '../data/classes.js';
import { ELEMENTS } from '../data/elements.js';
import { SLOTS, PCT_STAT_KEYS } from '../data/items.js';
import { STAT_KEYS } from '../data/stats.js';
import { shieldTrait, hasShield } from '../data/gear.js';
import { itemWeaponTrait, NATIVE_TYPE } from '../data/weapons.js';
import { emptyMods, addMods, statsCore, computePower, isAttuned, ATTUNEMENT_BONUS, PLUS_BONUS, levelFactor } from './stats.js';
import { gemMods } from '../data/mine.js';
import { generateItem } from './loot.js';
import { trackMax } from './track.js';
export { compSlots };
export const companionLevel = (heroLevel) => Math.max(1, heroLevel - COMP_LEVEL_OFFSET);
export const gearOf = (state, sub) => (state.team.gear && state.team.gear[sub]) || {};
export const companionSlotIds = (sub) => SLOTS.filter((s) => !s.shieldOnly || hasShield(sub)).map((s) => s.id);
function allocByFocus(sub, level) {
  const w = SUBCLASSES[sub].focus; const total = Object.values(w).reduce((a, b) => a + b, 0); const pts = Math.round(COMP_POINTS_PER_LEVEL * (level - 1)); const out = {};
  for (const [k, v] of Object.entries(w)) out[k] = Math.floor((pts * v) / total);
  return out;
}
// Statistiche e Potenza di un compagno con un certo equipaggiamento (gear può essere sostituito per confrontare un oggetto)
export function companionCalc(state, sub, gear = gearOf(state, sub), heroLevel = state.player.level) {
  const level = companionLevel(heroLevel); const element = SUBCLASSES[sub].element; const mods = emptyMods();
  addMods(mods, ELEMENTS[element].mods); addMods(mods, SUBCLASSES[sub].mods); mods.timeRed = 0; mods.craftRed = 0; mods.offlinePct = 0; mods.offlineCapBonusH = 0;
  const flat = Object.fromEntries(STAT_KEYS.map((k) => [k, 0]));
  for (const item of Object.values(gear)) {
    if (!item) continue;
    for (const a of item.affixes) { if (a.key === 'elemDmg') mods.elemDmg[a.element] += a.value; else mods[a.key] = (mods[a.key] || 0) + a.value; }
    addMods(mods, gemMods(item, levelFactor(item, level)));
    const mul = (isAttuned(item, element) ? 1 + ATTUNEMENT_BONUS : 1) * (1 + PLUS_BONUS * (item.plus || 0)) * levelFactor(item, level);
    for (const [stat, val] of Object.entries(item.stats)) flat[stat] += val * mul;
  }
  const wtr = itemWeaponTrait(gear.arma, sub); if (wtr) addMods(mods, wtr.mods);
  if (gear.scudo && gear.scudo.sub === sub && shieldTrait(sub)) addMods(mods, shieldTrait(sub).mods);
  const stats = statsCore({ level, mods, flat, pts: allocByFocus(sub, level) });
  for (const k of ['VIT', 'ATK', 'DEF']) stats[k] *= COMP_POWER;
  return { stats, mods, level, power: computePower(stats, level) };
}
export const companionPowerWith = (state, sub, item) => companionCalc(state, sub, { ...gearOf(state, sub), [item.slot]: item }).power;
// Equipaggiamento iniziale: un set Raro al livello del compagno, così non entra in battaglia a mani vuote
export function starterGear(sub, heroLevel) {
  const gear = {}; const ilvl = Math.max(1, companionLevel(heroLevel));
  for (const id of companionSlotIds(sub)) { const it = generateItem({ ilvl, slotId: id, rarityId: 'raro', ctx: { sub, lvl: 1 }, wt: id === 'arma' ? NATIVE_TYPE[sub] : null }); it.isNew = false; gear[id] = it; }
  return gear;
}
export function companionUnit(state, sub, idx) {
  const def = COMPANIONS[sub]; const gear = gearOf(state, sub); const c = companionCalc(state, sub, gear); const s = c.stats;
  const wtr2 = itemWeaponTrait(gear.arma, sub); const w = wtr2 ? wtr2.combat : {}; const sh = gear.scudo; const sht = sh && sh.sub === sub && shieldTrait(sub) ? shieldTrait(sub).combat : {};
  return { id: `c${idx + 1}`, side: 'p', name: def.name, element: SUBCLASSES[sub].element, lvl: c.level, sub, look: def.look, abils: abilitiesFor(sub, c.level),
    maxHp: Math.round(s.VIT), atk: s.ATK, def: s.DEF, vel: s.VEL, crt: s.CRT, crd: s.CRD, sch: s.SCH, fort: s.FOR, dmgMul: 1, mods: c.mods, wt: w, sht, companion: true, weaponItem: gear.arma || null };
}
export const contextAllowed = (ctx) => COMP_CONTEXTS.includes(ctx);
export function activeCompanions(state, ctx) {
  if (!contextAllowed(ctx) || state.player.level < COMP_SLOT_LEVELS[0]) return [];
  return state.team.owned.slice(0, compSlots(state.player.level)).map((sub, i) => companionUnit(state, sub, i));
}
export function recruitInfo(state, sub) {
  const p = state.player;
  if (state.team.owned.includes(sub)) return { ok: false, reason: 'Già scelto' };
  if (sub === p.subclass) return { ok: false, reason: 'È la tua stessa sottoclasse' };
  if (state.team.owned.length >= COMP_MAX) return { ok: false, reason: 'Hai già i tuoi 2 compagni' };
  const need = COMP_SLOT_LEVELS[state.team.owned.length];
  if (p.level < need) return { ok: false, reason: `Il posto si sblocca al livello ${need}` };
  if (p.gold < RECRUIT.gold || (p.materials[RECRUIT.matId] || 0) < RECRUIT.matN) return { ok: false, reason: 'Risorse insufficienti' };
  return { ok: true, reason: '' };
}
// La scelta è definitiva: il compagno non si può sostituire
export function recruit(state, sub) {
  const i = recruitInfo(state, sub); if (!i.ok) return { error: i.reason };
  state.player.gold -= RECRUIT.gold; state.player.materials[RECRUIT.matId] -= RECRUIT.matN;
  state.team.owned.push(sub); state.team.gear[sub] = starterGear(sub, state.player.level); trackMax(state, 'companions', state.team.owned.length);
  return { ok: true };
}
// Equipaggia / rimuove un oggetto di un compagno (owner = sottoclasse)
export function equipOn(state, id, owner) {
  const idx = state.bag.findIndex((i) => i.id === id); if (idx < 0) return { error: 'Oggetto non trovato' };
  const item = state.bag[idx];
  const set = owner === 'hero' ? state.equipped : (state.team.gear[owner] = state.team.gear[owner] || {});
  const old = set[item.slot]; state.bag.splice(idx, 1); if (old) state.bag.push(old); set[item.slot] = item; item.isNew = false;
  return { ok: true, item };
}
export function unequipFrom(state, slotId, owner) {
  const set = owner === 'hero' ? state.equipped : (state.team.gear && state.team.gear[owner]); const it = set && set[slotId]; if (!it) return { error: 'Slot vuoto' };
  delete set[slotId]; state.bag.push(it); return { ok: true };
}
// Equipaggiamento di riferimento (per la Potenza consigliata): set Epico completo al livello dato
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
// Potenza di riferimento (consigliata) a un dato livello: equipaggiamento epico completo e punti ben distribuiti
export function referencePower(level) {
  const w = { VIT: 3, ATK: 3, DEF: 2, VEL: 1, CRT: 1 }; const tot = 10; const pts = Math.round(2.8 * (level - 1)); const alloc = {};
  for (const [k, v] of Object.entries(w)) alloc[k] = Math.floor((pts * v) / tot);
  const stats = statsCore({ level, mods: emptyMods(), flat: gearFlat(level), pts: alloc });
  return computePower(stats, level);
}

// Potenza consigliata contro un boss: parte dalla potenza di riferimento e cresce con il livello di sfida
export const bossRecommended = (level, challenge, challengeMulFn) => Math.round(referencePower(level) * challengeMulFn(challenge));
