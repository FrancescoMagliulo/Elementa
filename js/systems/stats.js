// Calcolo delle statistiche finali e della Potenza
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { AFFIX_DEFS } from '../data/items.js';
import { STAT_INFO } from '../data/stats.js';
import { shieldTrait } from '../data/gear.js';
import { itemWeaponTrait } from '../data/weapons.js';
import { MAX_TIME_REDUCTION, BASE_OFFLINE_CAP_H } from '../data/missions.js';
import { mountMods } from './mounts.js';
import { archiveMods } from './archive.js';
import { gemMods } from '../data/mine.js';
import { starMods } from './prestige.js';
export const ATTUNEMENT_BONUS = 0.10; // oggetti dell'elemento del personaggio: +10% stat
export const PLUS_BONUS = 0.08;       // ogni livello di potenziamento (+1...+10): +8% alle statistiche base dell'oggetto
export const emptyMods = () => ({ pctVIT: 0, pctATK: 0, pctDEF: 0, pctVEL: 0, flatCRT: 0, flatCRD: 0, flatSCH: 0, flatFOR: 0,
  timeRed: 0, goldPct: 0, xpPct: 0, matPct: 0, offlinePct: 0, offlineCapBonusH: 0, extraRolls: 0, extraRollChance: 0,
  dmgRed: 0, healPct: 0, aoePct: 0, slowChance: 0, craftRed: 0, elemDmg: { aria: 0, terra: 0, acqua: 0 } });
export const addMods = (t, src) => { for (const [k, v] of Object.entries(src || {})) t[k] = (t[k] || 0) + v; };
// v0.9: un oggetto molto più alto del tuo livello (oltre +12) funziona solo in parte: serve a bilanciare la Rinascita e i premi dei livelli di sfida alti.
export const LEVEL_SLACK = 12;
export const TOP_SLACK = 38;   // Mitici e Ascesi: limite più largo, così quelli portati con te dopo una Rinascita non si spengono (≈ un quarto della forza al livello 1)
export const slackOf = (item) => (item && (item.rarity === 'mitico' || item.rarity === 'ascesi') ? TOP_SLACK : LEVEL_SLACK);
export const levelFactor = (item, level) => (item && item.ilvl > level + slackOf(item) ? Math.pow(Math.max(0.05, (level + slackOf(item)) / item.ilvl), 1.5) : 1);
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
    addMods(mods, gemMods(item, levelFactor(item, p.level)));
  }
  const wtr = itemWeaponTrait(equipped.arma, p.subclass); if (wtr) addMods(mods, wtr.mods);
  const sh = equipped.scudo; if (sh && sh.sub === p.subclass && shieldTrait(p.subclass)) addMods(mods, shieldTrait(p.subclass).mods);
  addMods(mods, mountMods(state)); addMods(mods, archiveMods(state)); addMods(mods, starMods(state));
  mods.timeRed = Math.min(MAX_TIME_REDUCTION, mods.timeRed);
  return mods;
}
export const offlineCapMs = (mods) => (BASE_OFFLINE_CAP_H + mods.offlineCapBonusH) * 3600 * 1000;
export const isAttuned = (item, element) => !!item && ((item.element && item.element === element) || (item.hybrid && item.hybrid.includes(element)));
// Critico e Schivata "a valore": il valore (rating) si converte in percentuale in base al livello, come nei giochi di questo genere.
// % = tetto × valore / (valore + BASE + PER_LIVELLO × livello). A parità di valore, salire di livello abbassa la percentuale.
export const RATING = { scale: 10, base: 250, perLevel: 10, capCRT: 50, capSCH: 40 };
export const ratingToPct = (value, cap, level) => (cap * value) / (value + RATING.base + RATING.perLevel * level);
// Formula centrale delle statistiche (usata anche per i compagni)
export function statsCore({ level: L, mods, flat, pts }) {
  const f = { ...flat }; for (const k of Object.keys(STAT_INFO)) f[k] = (f[k] || 0) + ((pts && pts[k]) || 0) * STAT_INFO[k].perPoint;
  const crtV = RATING.scale * (5 + f.CRT + mods.flatCRT); const schV = RATING.scale * (3 + f.SCH + mods.flatSCH);
  return {
    VIT: (100 + 15 * (L - 1) + f.VIT) * (1 + mods.pctVIT / 100), ATK: (10 + 2.7 * (L - 1) + f.ATK) * (1 + mods.pctATK / 100),
    DEF: (5 + 1.6 * (L - 1) + f.DEF) * (1 + mods.pctDEF / 100), VEL: (100 + 0.6 * (L - 1) + f.VEL) * (1 + mods.pctVEL / 100),
    CRT: ratingToPct(crtV, RATING.capCRT, L), CRD: 150 + f.CRD + mods.flatCRD,
    SCH: ratingToPct(schV, RATING.capSCH, L), FOR: f.FOR + mods.flatFOR, CRTv: crtV, SCHv: schV,
  };
}
export function computeStats(state, equipped = state.equipped, alloc = null) {
  const p = state.player; const mods = collectMods(state, equipped);
  const flat = { VIT: 0, ATK: 0, DEF: 0, VEL: 0, CRT: 0, CRD: 0, SCH: 0, FOR: 0 };
  for (const item of Object.values(equipped)) {
    if (!item) continue;
    const mul = (isAttuned(item, p.element) ? 1 + ATTUNEMENT_BONUS : 1) * (1 + PLUS_BONUS * (item.plus || 0)) * levelFactor(item, p.level);
    for (const [stat, val] of Object.entries(item.stats)) flat[stat] += val * mul;
  }
  const stats = statsCore({ level: p.level, mods, flat, pts: alloc || p.alloc || {} });
  return { stats, mods, power: computePower(stats, p.level) };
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
