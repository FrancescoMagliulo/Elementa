// Calcolo delle statistiche finali e della Potenza
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { AFFIX_DEFS } from '../data/items.js';
import { STAT_INFO } from '../data/stats.js';
import { MAX_TIME_REDUCTION, BASE_OFFLINE_CAP_H } from '../data/missions.js';
export const ATTUNEMENT_BONUS = 0.10; // oggetti dell'elemento del personaggio: +10% stat
export const PLUS_BONUS = 0.08;       // ogni livello di potenziamento (+1...+10): +8% alle statistiche base dell'oggetto
const emptyMods = () => ({ pctVIT: 0, pctATK: 0, pctDEF: 0, pctVEL: 0, flatCRT: 0, flatCRD: 0, flatSCH: 0, flatFOR: 0,
  timeRed: 0, goldPct: 0, xpPct: 0, matPct: 0, offlinePct: 0, offlineCapBonusH: 0, extraRolls: 0, extraRollChance: 0,
  dmgRed: 0, healPct: 0, aoePct: 0, slowChance: 0, craftRed: 0, elemDmg: { aria: 0, terra: 0, acqua: 0 } });
const addMods = (t, src) => { for (const [k, v] of Object.entries(src)) t[k] = (t[k] || 0) + v; };
export function collectMods(state, equipped = state.equipped) {
  const p = state.player; const mods = emptyMods(); const el = ELEMENTS[p.element];
  addMods(mods, el.mods);
  for (const lm of el.levelMods) if (p.level >= lm.lv) addMods(mods, lm.mods);
  addMods(mods, SUBCLASSES[p.subclass].mods);
  for (const item of Object.values(equipped)) {
    if (!item) continue;
    for (const a of item.affixes) {
      if (a.key === 'elemDmg') mods.elemDmg[a.element] += a.value; else mods[a.key] = (mods[a.key] || 0) + a.value;
    }
  }
  mods.timeRed = Math.min(MAX_TIME_REDUCTION, mods.timeRed);
  return mods;
}
export const offlineCapMs = (mods) => (BASE_OFFLINE_CAP_H + mods.offlineCapBonusH) * 3600 * 1000;
export const isAttuned = (item, element) => !!item && ((item.element && item.element === element) || (item.hybrid && item.hybrid.includes(element)));
// alloc = punti statistica (se omesso usa quelli del giocatore; serve per le anteprime)
export function computeStats(state, equipped = state.equipped, alloc = null) {
  const p = state.player; const L = p.level; const pts = alloc || p.alloc || {}; const mods = collectMods(state, equipped);
  const flat = { VIT: 0, ATK: 0, DEF: 0, VEL: 0, CRT: 0, CRD: 0, SCH: 0, FOR: 0 };
  for (const item of Object.values(equipped)) {
    if (!item) continue;
    const mul = (isAttuned(item, p.element) ? 1 + ATTUNEMENT_BONUS : 1) * (1 + PLUS_BONUS * (item.plus || 0));
    for (const [stat, val] of Object.entries(item.stats)) flat[stat] += val * mul;
  }
  for (const k of Object.keys(STAT_INFO)) flat[k] += (pts[k] || 0) * STAT_INFO[k].perPoint;
  const stats = {
    VIT: (100 + 12 * (L - 1) + flat.VIT) * (1 + mods.pctVIT / 100), ATK: (10 + 2 * (L - 1) + flat.ATK) * (1 + mods.pctATK / 100),
    DEF: (5 + 1.2 * (L - 1) + flat.DEF) * (1 + mods.pctDEF / 100), VEL: (100 + 0.5 * (L - 1) + flat.VEL) * (1 + mods.pctVEL / 100),
    CRT: Math.min(60, 5 + flat.CRT + mods.flatCRT), CRD: 150 + flat.CRD + mods.flatCRD,
    SCH: Math.min(40, 3 + flat.SCH + mods.flatSCH), FOR: flat.FOR + mods.flatFOR,
  };
  return { stats, mods, power: computePower(stats, L) };
}
export function computePower(s, level) {
  const R = s.DEF / (s.DEF + 100 + 10 * level);
  const offense = s.ATK * (1 + (s.CRT / 100) * (s.CRD / 100 - 1)) * (s.VEL / 100);
  const defense = s.VIT / (1 - R) / (1 - s.SCH / 100);
  return Math.round(Math.sqrt(offense * defense));
}
export const powerWith = (state, item) => computeStats(state, { ...state.equipped, [item.slot]: item }).power;
export function describeMods(mods) {
  const out = []; const add = (v, fn) => { if (v) out.push(fn(Math.round(v * 10) / 10)); };
  add(mods.timeRed, (v) => `Tempo missioni -${v}%`); add(mods.xpPct, (v) => `Esperienza +${v}%`); add(mods.goldPct, (v) => `Oro +${v}%`);
  add(mods.matPct, (v) => `Materiali +${v}%`); add(mods.offlinePct, (v) => `Ricompense offline +${v}%`);
  add(mods.offlineCapBonusH, (v) => `Limite offline +${v}h`); add(mods.extraRolls, (v) => `+${v} tiro di loot a missione`);
  add(mods.extraRollChance, (v) => `${v}% di un tiro di loot extra`); add(mods.dmgRed, (v) => `Danni subiti -${v}%`);
  add(mods.healPct, (v) => `Cure ricevute +${v}%`); add(mods.aoePct, (v) => `Danno ad area +${v}%`); add(mods.slowChance, (v) => `${v}% di rallentare`);
  add(mods.craftRed, (v) => `Costi di forgia -${v}%`);
  for (const [el, v] of Object.entries(mods.elemDmg)) add(v, (x) => AFFIX_DEFS.elemDmg.text(x, el));
  return out;
}
