// Miniera, pietre e incavi (v0.9)
import { MINE, MINE_UNLOCK_LEVEL, MINE_MAX, GRADES, STONES, STONE_MAP, stoneKey, parseKey, fuseChance, fuseCost, SOCKETS_MAX, socketCap, SOCKET_COST, removeCost, socketMax, PASSIVE_SHARE, DIG_DEPTH_MAP, DIG_DUR_MAP, DIG_FOCUS, digSlots, digUpgradeChance, digCost, digStones, digMineral } from '../data/mine.js';
import { rand, pick, chance, uid } from '../core/rng.js';
import { track, trackMax } from './track.js';
export const freshMine = () => ({ level: 1, stock: {}, mineral: 0, since: null, focus: 'casuale', made: 0, digs: [] });
const ts = (state) => state.settings.timeScale || 1;
export const mineUnlocked = (state) => state.player.level >= MINE_UNLOCK_LEVEL;
const mult = (state) => 1 + (6 * ((state.rebirth && state.rebirth.tree && state.rebirth.tree.min) || 0)) / 100;
// Produzione accumulata (stima: numero di pietre e minerale) dall'ultimo ritiro
export function mineStatus(state, now = Date.now()) {
  const m = state.mine; if (!mineUnlocked(state)) return { unlocked: false };
  if (m.since == null) m.since = now;
  const hours = Math.max(0, ((now - m.since) / 3600000) * ts(state)); const cap = MINE.capHours(m.level); const used = Math.min(hours, cap);
  const stones = Math.floor(used * MINE.perHour(m.level) * PASSIVE_SHARE * mult(state)); const mineral = Math.floor(used * MINE.mineralPerHour(m.level) * PASSIVE_SHARE * mult(state));
  return { unlocked: true, hours: used, cap, stones, mineral, full: hours >= cap, perHour: Math.round(MINE.perHour(m.level) * PASSIVE_SHARE * mult(state) * 10) / 10, mineralPerHour: Math.round(MINE.mineralPerHour(m.level) * PASSIVE_SHARE * mult(state) * 10) / 10 };
}
function drawStone(m) {
  const { g2, g3 } = MINE.gradeChances(m.level); const r = rand(); const g = r < g3 ? 3 : r < g3 + g2 ? 2 : 1;
  const t = m.focus !== 'casuale' && STONE_MAP[m.focus] && rand() < MINE.focusShare ? m.focus : pick(STONES).id; return { t, g };
}
export function collectMine(state, now = Date.now()) {
  const st = mineStatus(state, now); if (!st.unlocked) return { error: 'La miniera si sblocca al livello ' + MINE_UNLOCK_LEVEL };
  if (st.stones < 1 && st.mineral < 1) return { error: 'Non c’è ancora nulla da ritirare' };
  const m = state.mine; const got = {};
  for (let i = 0; i < st.stones; i++) { const s = drawStone(m); const k = stoneKey(s.t, s.g); m.stock[k] = (m.stock[k] || 0) + 1; got[k] = (got[k] || 0) + 1; }
  m.mineral += st.mineral; m.since = now; m.made += st.stones; track(state, 'stonesMined', st.stones);
  return { ok: true, stones: st.stones, mineral: st.mineral, got };
}
export function setFocus(state, id) { if (id === 'casuale' || STONE_MAP[id]) state.mine.focus = id; }
export function upgradeInfo(state) {
  const m = state.mine; if (m.level >= MINE_MAX) return { max: true }; const gold = MINE.upgradeGold(m.level); const mineral = MINE.upgradeMineral(m.level);
  return { gold, mineral, ok: state.player.gold >= gold && m.mineral >= mineral, to: m.level + 1 };
}
export function upgradeMine(state, now = Date.now()) {
  const i = upgradeInfo(state); if (i.max) return { error: 'La miniera è al livello massimo' }; if (!i.ok) return { error: 'Risorse insufficienti' };
  collectMine(state, now); // ritira prima di cambiare il ritmo
  state.player.gold -= i.gold; state.mine.mineral -= i.mineral; state.mine.level += 1; trackMax(state, 'mineLevel', state.mine.level); return { ok: true, level: state.mine.level };
}
export const stockCount = (state, id, g) => state.mine.stock[stoneKey(id, g)] || 0;
export const stockList = (state) => Object.entries(state.mine.stock).filter(([, n]) => n > 0).map(([k, n]) => ({ ...parseKey(k), n })).sort((a, b) => b.g - a.g || a.id.localeCompare(b.id));
export const totalStones = (state) => Object.values(state.mine.stock).reduce((a, b) => a + b, 0);
// ---- fusione: 3 → 1, se fallisce le 3 pietre sono perse ----
export function fuseInfo(state, id, g) {
  if (g >= GRADES) return { ok: false, reason: 'Già al grado massimo' };
  const n = stockCount(state, id, g); const cost = fuseCost(g + 1); const ch = fuseChance(g + 1, state.mine.level);
  let reason = ''; if (n < 3) reason = 'Servono 3 pietre uguali'; else if (state.player.gold < cost) reason = 'Oro insufficiente';
  return { ok: !reason, reason, n, cost, chance: ch };
}
export function fuseStones(state, id, g) {
  const i = fuseInfo(state, id, g); if (!i.ok) return { error: i.reason };
  const k = stoneKey(id, g); state.mine.stock[k] -= 3; state.player.gold -= i.cost; track(state, 'craftOps'); track(state, 'fusions');
  if (chance(i.chance)) { const k2 = stoneKey(id, g + 1); state.mine.stock[k2] = (state.mine.stock[k2] || 0) + 1; track(state, 'fusionWins'); trackMax(state, 'bestGrade', g + 1); return { ok: true, success: true, grade: g + 1 }; }
  return { ok: true, success: false, grade: g, lost: 3 };
}
// Fonde tutte le pietre possibili di un tipo e grado finché ci sono 3 pietre (restituisce il riepilogo)
export function fuseAll(state, id, g) {
  let tries = 0; let wins = 0; let lost = 0; const startGold = state.player.gold;
  while (tries < 200) { const r = fuseStones(state, id, g); if (r.error) break; tries += 1; if (r.success) wins += 1; else lost += 3; }
  return { tries, wins, lost, gold: startGold - state.player.gold };
}
// ---- incavi ----
export const gemsOf = (item) => item.gems || (item.gems = []);
export function addSocketInfo(state, item) {
  if (!item) return { ok: false, reason: 'Oggetto non trovato' };
  if ((item.sockets || 0) >= socketCap(item)) return { ok: false, reason: `Incavi al massimo (${socketCap(item)})` };
  const gold = SOCKET_COST(item, item.sockets || 0); return { ok: state.player.gold >= gold, gold, reason: state.player.gold >= gold ? '' : 'Oro insufficiente' };
}
export function addSocket(state, item) {
  const i = addSocketInfo(state, item); if (!i.ok) return { error: i.reason }; state.player.gold -= i.gold; item.sockets = (item.sockets || 0) + 1; track(state, 'craftOps'); return { ok: true };
}
export function socketGem(state, item, idx, id, g) {
  const max = socketMax(item); if (idx < 0 || idx >= max) return { error: 'Incavo non valido' };
  const arr = gemsOf(item); if (arr[idx]) return { error: 'L’incavo è già occupato: togli prima la pietra' };
  const k = stoneKey(id, g); if (!(state.mine.stock[k] > 0)) return { error: 'Pietra non disponibile' };
  state.mine.stock[k] -= 1; arr[idx] = { t: id, g }; track(state, 'craftOps'); track(state, 'gemsSet'); return { ok: true };
}
export function removeGem(state, item, idx) {
  const arr = gemsOf(item); const gem = arr[idx]; if (!gem) return { error: 'Incavo vuoto' };
  const cost = removeCost(gem.g); if (state.player.gold < cost) return { error: 'Oro insufficiente' };
  state.player.gold -= cost; const k = stoneKey(gem.t, gem.g); state.mine.stock[k] = (state.mine.stock[k] || 0) + 1; arr[idx] = null; return { ok: true, cost };
}
// Restituisce al magazzino le pietre di un oggetto che sparisce (vendita, smantellamento, fusione)
export function releaseGems(state, item) {
  for (const gem of item.gems || []) if (gem) { const k = stoneKey(gem.t, gem.g); state.mine.stock[k] = (state.mine.stock[k] || 0) + 1; }
  item.gems = [];
}
export const gemCount = (item) => (item.gems || []).filter(Boolean).length;

// ---- Scavi a tempo ----
export const digSlotCount = (state) => digSlots(state.mine.level);
export const depthUnlocked = (state, depth) => state.mine.level >= depth.unlock;
export function digStatus(dig, now = Date.now()) {
  const el = Math.max(0, now - dig.start); return { pct: Math.min(1, el / dig.dur), remaining: Math.max(0, dig.dur - el), ready: el >= dig.dur };
}
export function digPreview(state, depthId, durId) {
  const depth = DIG_DEPTH_MAP[depthId]; const dur = DIG_DUR_MAP[durId]; const lv = state.mine.level; const hours = dur.mins / 60;
  const gold = digCost(lv, hours, depth); const stones = digStones(lv, hours, depth, dur.eff, mult(state)); const mineral = digMineral(lv, hours, depth, dur.eff, mult(state));
  const lo = depth.baseGrade; const p = digUpgradeChance(lv);
  return { depth, dur, gold, stones, mineral, gradeLo: lo, gradeHi: Math.min(GRADES, lo + 2), upChance: p, ok: state.player.gold >= gold };
}
export function startDig(state, depthId, durId, stone, now = Date.now()) {
  const m = state.mine; if (!mineUnlocked(state)) return { error: 'La miniera si sblocca al livello ' + MINE_UNLOCK_LEVEL };
  const depth = DIG_DEPTH_MAP[depthId]; const dur = DIG_DUR_MAP[durId]; if (!depth || !dur) return { error: 'Scavo non valido' };
  if (!depthUnlocked(state, depth)) return { error: `${depth.name}: serve la miniera al livello ${depth.unlock}` };
  if ((m.digs || []).length >= digSlotCount(state)) return { error: 'Tutti gli slot di scavo sono occupati' };
  const pv = digPreview(state, depthId, durId); if (!pv.ok) return { error: 'Oro insufficiente' };
  if (stone !== 'casuale' && !STONE_MAP[stone]) stone = 'casuale';
  state.player.gold -= pv.gold; collectMine(state, now); // ritira il filone prima: tiene il conto pulito
  m.digs.push({ id: uid(), start: now, dur: Math.max(300, (dur.mins * 60000) / (state.settings.timeScale || 1)), depth: depthId, durId, stone, hours: dur.mins / 60 });
  track(state, 'digsStarted'); return { ok: true };
}
function digStoneDraw(m, dig) {
  const depth = DIG_DEPTH_MAP[dig.depth]; const p = digUpgradeChance(m.level); let g = depth.baseGrade;
  for (let i = 0; i < 2; i++) if (g < GRADES && rand() < p) g += 1;
  const t = dig.stone !== 'casuale' && STONE_MAP[dig.stone] && rand() < DIG_FOCUS ? dig.stone : pick(STONES).id; return { t, g };
}
export function collectDig(state, digId, now = Date.now()) {
  const m = state.mine; const i = (m.digs || []).findIndex((d) => d.id === digId); if (i < 0) return { error: 'Scavo non trovato' };
  const dig = m.digs[i]; if (!digStatus(dig, now).ready) return { error: 'Lo scavo non è ancora finito' };
  const dur = DIG_DUR_MAP[dig.durId]; const depth = DIG_DEPTH_MAP[dig.depth]; const count = digStones(m.level, dig.hours, depth, dur.eff, mult(state)); const mineral = digMineral(m.level, dig.hours, depth, dur.eff, mult(state));
  const got = {}; let best = 0;
  for (let k = 0; k < count; k++) { const s = digStoneDraw(m, dig); const key = stoneKey(s.t, s.g); m.stock[key] = (m.stock[key] || 0) + 1; got[key] = (got[key] || 0) + 1; best = Math.max(best, s.g); }
  m.mineral += mineral; m.made += count; m.digs.splice(i, 1); track(state, 'stonesMined', count); track(state, 'digsDone'); trackMax(state, 'bestGrade', best);
  return { ok: true, stones: count, mineral, got, best };
}
export function collectAllDigs(state, now = Date.now()) {
  let stones = 0; let mineral = 0; let n = 0;
  for (const d of [...(state.mine.digs || [])]) { const r = collectDig(state, d.id, now); if (r.ok) { stones += r.stones; mineral += r.mineral; n += 1; } }
  return { n, stones, mineral };
}
export const readyDigs = (state, now = Date.now()) => (state.mine.digs || []).filter((d) => digStatus(d, now).ready).length;
export function cancelDig(state, digId) { const m = state.mine; const i = (m.digs || []).findIndex((d) => d.id === digId); if (i < 0) return { error: 'Scavo non trovato' }; m.digs.splice(i, 1); return { ok: true }; }
