// Forgia: forgiatura a timer, potenziamento +1...+10, riforgiatura degli affissi, fusione ibrida, smantellamento
import { RARITY_MAP, INVENTORY_CAP, AFFIX_DEFS } from '../data/items.js';
import { ZONE_MAP, zoneVisible } from '../data/missions.js';
import { hasShield } from '../data/gear.js';
import { collectMods, computeStats } from './stats.js';
import { generateItem, makeAffix, affixTier } from './loot.js';
import { onItemAcquired } from './acquire.js';
import { releaseGems } from './mine.js';
import { weaponInfo, isSig, subOfElement } from '../data/weapons.js';
import { track, trackMax } from './track.js';
import { randInt, randRange, pick, sample, chance } from '../core/rng.js';
import { round1 } from '../core/format.js';
export const MAX_PLUS = 10;
const CHANCE = [1, 1, 1, 1, 1, 0.85, 0.75, 0.65, 0.55, 0.45];
export const CRAFT_MINS = 20;
export const upgradeChance = (plus) => (plus >= MAX_PLUS ? 0 : CHANCE[plus]);
export const matTier = (ilvl) => Math.min(12, Math.max(1, Math.ceil(ilvl / 10)));
export const matOf = (ilvl) => ZONE_MAP[matTier(ilvl)].material;
const costMul = (state) => 1 - Math.min(0.5, collectMods(state).craftRed / 100);
export function findAny(state, id) {
  const bagItem = state.bag.find((i) => i.id === id); if (bagItem) return { item: bagItem, where: 'bag' };
  for (const it of Object.values(state.equipped)) if (it && it.id === id) return { item: it, where: 'equipped', owner: 'hero' };
  for (const [sub, gear] of Object.entries((state.team && state.team.gear) || {})) for (const it of Object.values(gear)) if (it && it.id === id) return { item: it, where: 'equipped', owner: sub };
  return null;
}
const have = (state, matId) => state.player.materials[matId] || 0;
function pay(state, c) { state.player.gold -= c.gold; state.player.materials[c.mat.id] = have(state, c.mat.id) - c.matN; }
const canPay = (state, c) => state.player.gold >= c.gold && have(state, c.mat.id) >= c.matN;
export { canPay };
export function upgradeCost(state, item) {
  const n = item.plus || 0; const m = costMul(state); const rm = RARITY_MAP[item.rarity].mult;
  return { gold: Math.ceil(m * 22 * (1 + item.ilvl * 0.4) * Math.pow(n + 1, 1.35) * rm), mat: matOf(item.ilvl), matN: Math.ceil(m * (2 + n * 2) * (1 + item.ilvl / 30)) };
}
export function tryUpgrade(state, id) {
  const f = findAny(state, id); if (!f) return { error: 'Oggetto non trovato' };
  const item = f.item; const plus = item.plus || 0;
  if (plus >= MAX_PLUS) return { error: 'Già al massimo (+10)' };
  const c = upgradeCost(state, item); if (!canPay(state, c)) return { error: 'Risorse insufficienti' };
  pay(state, c); track(state, 'craftOps');
  if (chance(upgradeChance(plus))) { item.plus = plus + 1; track(state, 'upgrades'); trackMax(state, 'maxPlus', item.plus); return { ok: true, success: true, plus: item.plus }; }
  if (plus >= 6) item.plus = plus - 1;
  return { ok: true, success: false, plus: item.plus || 0 };
}
export function rerollCost(state, item) {
  const n = item.rerolls || 0; const m = costMul(state); const rm = RARITY_MAP[item.rarity].mult;
  return { gold: Math.ceil(m * 40 * (1 + item.ilvl * 0.4) * (1 + n * 0.5) * rm), mat: matOf(item.ilvl), matN: Math.ceil(m * (3 + n) * (1 + item.ilvl / 30)) };
}
export function rerollAffix(state, id, index) {
  const f = findAny(state, id); if (!f) return { error: 'Oggetto non trovato' };
  const item = f.item; const old = item.affixes[index];
  if (!old || old.unique) return { error: 'Questo affisso non si può riforgiare' };
  const c = rerollCost(state, item); if (!canPay(state, c)) return { error: 'Risorse insufficienti' };
  const taken = new Set(item.affixes.map((a) => a.key));
  const keys = Object.keys(AFFIX_DEFS).filter((k) => !taken.has(k));
  const neu = makeAffix(pick(keys), item.ilvl); neu.value = Math.max(neu.value, 0.1);
  pay(state, c); item.affixes[index] = neu; item.rerolls = (item.rerolls || 0) + 1; track(state, 'craftOps');
  return { ok: true, old, neu };
}
// Chiave di fusione: le armi si fondono nella stessa famiglia di elemento, gli altri pezzi nella stessa sottoclasse
export const fuseKey = (i) => (i.slot === 'arma' && i.wt ? `fam:${weaponInfo(i.wt).element}` : (i.sub || null));
export const elementsOf = (item) => (item.hybrid ? item.hybrid : item.element ? [item.element] : []);
export function fusionInfo(state, items) {
  const info = { ok: false, reason: '', cost: null, elements: [], outRarity: null };
  if (items.length !== 3) { info.reason = 'Scegli 3 oggetti dello stesso tipo'; return info; }
  if (items.some((i) => i.slot !== items[0].slot)) { info.reason = 'Devono essere dello stesso tipo'; return info; }
  if (items.some((i) => fuseKey(i) !== fuseKey(items[0]))) { info.reason = items[0].slot === 'arma' ? 'Devono essere armi dello stesso elemento' : 'Devono essere della stessa sottoclasse'; return info; }
  if (items.some((i) => i.rarity === 'mitico' || i.rarity === 'ascesi' || (i.wt && isSig(i.wt)))) { info.reason = 'Gli oggetti Mitici, Ascesi e le armi firma non si possono fondere'; return info; }
  if (items.some((i) => i.locked)) { info.reason = 'Un oggetto è bloccato'; return info; }
  info.elements = [...new Set(items.flatMap(elementsOf))];
  const ilvl = Math.max(...items.map((i) => i.ilvl)); const m = costMul(state);
  info.cost = { gold: Math.ceil(m * 150 * (1 + ilvl * 0.5)), mat: matOf(ilvl), matN: Math.ceil(m * 10 * (1 + ilvl / 30)) };
  info.outRarity = ['comune', 'non_comune', 'raro', 'epico', 'leggendario'][Math.min(4, Math.max(...items.map((i) => RARITY_MAP[i.rarity].index)) + 1)];
  if (info.elements.length < 2) { info.reason = 'Servono almeno 2 elementi diversi'; return info; }
  if (state.bag.length - 2 > INVENTORY_CAP) { info.reason = 'Zaino pieno'; return info; }
  if (!canPay(state, info.cost)) { info.reason = 'Risorse insufficienti'; return info; }
  info.ok = true; return info;
}
export function fuse(state, ids) {
  const items = ids.map((id) => state.bag.find((i) => i.id === id)).filter(Boolean);
  const info = fusionInfo(state, items); if (!info.ok) return { error: info.reason || 'Fusione non valida' };
  const ilvl = Math.max(...items.map((i) => i.ilvl)); const { stats } = computeStats(state);
  pay(state, info.cost);
  const out = generateItem({ ilvl, slotId: items[0].slot, rarityId: info.outRarity, luck: stats.FOR, ctx: items[0].wt ? { sub: subOfElement(weaponInfo(items[0].wt).element), lvl: 1 } : items[0].sub ? { sub: items[0].sub, lvl: 1 } : null, wt: items[0].wt || null });
  const hy = sample(info.elements, 2); out.hybrid = hy; out.element = hy[0];
  const pool = items.flatMap((i) => i.affixes.filter((a) => !a.unique)); const inherited = []; const used = new Set();
  for (const a of sample(pool, pool.length)) { if (inherited.length >= 2) break; if (used.has(a.key)) continue; used.add(a.key); inherited.push({ ...a }); }
  const uniq = out.affixes.filter((a) => a.unique); const rest = out.affixes.filter((a) => !a.unique && !used.has(a.key));
  const target = out.affixes.length - uniq.length;
  out.affixes = [...inherited, ...rest].slice(0, Math.max(target, inherited.length)).concat(uniq);
  for (const el of hy) out.affixes.push({ key: 'elemDmg', element: el, value: round1(randRange(4, 8) * affixTier(ilvl)), hybrid: true });
  for (const it of items) releaseGems(state, it);
  state.bag = state.bag.filter((i) => !ids.includes(i.id)); state.bag.push(out);
  track(state, 'fused'); track(state, 'craftOps'); onItemAcquired(state, out);
  return { ok: true, item: out };
}
export function dismantleYield(item) {
  return { mat: matOf(item.ilvl), n: Math.max(1, Math.round((1 + item.ilvl / 5) * (RARITY_MAP[item.rarity].index + 1) + (item.plus || 0) * 2)) };
}
export function dismantle(state, ids) {
  const gained = {}; let count = 0;
  for (const id of ids) {
    const i = state.bag.findIndex((x) => x.id === id); if (i < 0 || state.bag[i].locked) continue;
    const y = dismantleYield(state.bag[i]); gained[y.mat.id] = (gained[y.mat.id] || 0) + y.n; releaseGems(state, state.bag[i]); state.bag.splice(i, 1); count += 1;
  }
  for (const [k, v] of Object.entries(gained)) state.player.materials[k] = (state.player.materials[k] || 0) + v;
  if (count) { track(state, 'dismantled', count); track(state, 'craftOps'); }
  return { count, gained };
}
export function craftCost(state, zone) { const m = costMul(state); return { gold: Math.ceil(m * zone.gold * 18), mat: zone.material, matN: Math.ceil(m * 25) }; }
export function startCraft(state, slotId, zoneId, now = Date.now()) {
  const zone = ZONE_MAP[zoneId]; if (!zone) return { error: 'Zona non valida' };
  if (state.forge.job) return { error: 'La forgia è già al lavoro' };
  if (slotId === 'scudo' && !hasShield(state.player.subclass)) return { error: 'La tua sottoclasse non usa lo scudo' };
  if (state.player.level < zone.minLv) return { error: `Richiede livello ${zone.minLv}` };
  if (!zoneVisible(state, zone)) return { error: `Richiede l’Ascesa ${zone.needRebirth}` };
  if (state.bag.length >= INVENTORY_CAP) return { error: 'Zaino pieno' };
  const c = craftCost(state, zone); if (!canPay(state, c)) return { error: 'Risorse insufficienti' };
  pay(state, c);
  state.forge.job = { slot: slotId, zone: zoneId, start: now, dur: Math.max(300, (CRAFT_MINS * 60000) / (state.settings.timeScale || 1)) };
  return { ok: true };
}
export function craftStatus(state, now = Date.now()) {
  const j = state.forge.job; if (!j) return null;
  const el = Math.max(0, now - j.start); return { job: j, pct: Math.min(1, el / j.dur), remaining: Math.max(0, j.dur - el), ready: el >= j.dur };
}
export function collectCraft(state, now = Date.now()) {
  const st = craftStatus(state, now); if (!st || !st.ready) return { error: 'Non è ancora pronto' };
  if (state.bag.length >= INVENTORY_CAP) return { error: 'Zaino pieno' };
  const zone = ZONE_MAP[st.job.zone]; const { stats } = computeStats(state);
  const item = generateItem({ ilvl: Math.max(zone.minLv, zone.maxLv - randInt(0, 2)), slotId: st.job.slot, minRarity: 'raro', luck: stats.FOR, ctx: { sub: state.player.subclass, lvl: 1 } });
  state.bag.push(item); state.forge.job = null; state.stats.crafted = (state.stats.crafted || 0) + 1; track(state, 'crafted'); track(state, 'craftOps'); onItemAcquired(state, item);
  return { ok: true, item };
}
