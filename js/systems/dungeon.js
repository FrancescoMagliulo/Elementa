// Super dungeon e Torre infinita (v0.8).
// Dungeon: percorso a piani con scelta tra due porte (scontro, élite, cura, tesoro). La vita NON si ricarica tra un piano e l'altro.
// Se l'eroe cade, subentra un compagno; l'eroe salvato torna con il 25% di vita. Un compagno che cade resta fuori fino a una cura.
// Torre: piani senza fine, un solo scontro per piano, boss ogni 10 piani (Leggendario garantito, Mitico ogni 50).
import { PORTALS, PORTAL_MAP, portalFloors, DUNGEON, TOWER } from '../data/dungeons.js';
import { ZONE_MAP, TYPE_MAP } from '../data/missions.js';
import { ZONE_ENEMIES, BALANCE, challengeMul } from '../data/enemies.js';
import { INVENTORY_CAP, ILVL_CAP } from '../data/items.js';
import { rand, randInt, pickWeighted, pick, chance, uid } from '../core/rng.js';
import { playerUnit, buildEncounter, buildBoss, simulate, unitMeta, heroMeta, companionMeta, enemyUnit } from './combat.js';
import { activeCompanions } from './companions.js';
import { generateItem, rollAscesi, rollSignature, rebirthsOf } from './loot.js';
import { ASC_DROP, SIG_DROP } from '../data/prestige.js';
import { computeStats } from './stats.js';
import { addXp, xpToNext, sellValue } from './progression.js';
import { goldPerLevel } from './allocation.js';
import { onItemAcquired } from './acquire.js';
import { gainMountXp } from './mounts.js';
import { discover } from './archive.js';
import { track, trackMax } from './track.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const freshDungeon = () => ({ keys: DUNGEON.keysMax, keyAt: null, cleared: {}, run: null });
export const freshTower = () => ({ floor: 1, best: 0, tries: TOWER.triesMax, triesAt: null });
const ts = (state) => state.settings.timeScale || 1;

// ---------- chiavi e tentativi (si ricaricano nel tempo, anche offline) ----------
function regen(count, max, stamp, intervalMs, now) {
  if (count >= max) return { count: max, stamp: null };
  const since = stamp == null ? now : stamp; const gained = Math.floor((now - since) / intervalMs);
  if (gained <= 0) return { count, stamp: since };
  const c = Math.min(max, count + gained);
  return { count: c, stamp: c >= max ? null : since + gained * intervalMs };
}
export function keysNow(state, now = Date.now()) {
  const d = state.dungeon; const r = regen(d.keys, DUNGEON.keysMax, d.keyAt, (DUNGEON.keyHours * 3600000) / ts(state), now);
  d.keys = r.count; d.keyAt = r.stamp; return { keys: d.keys, nextIn: r.stamp == null ? 0 : Math.max(0, r.stamp + (DUNGEON.keyHours * 3600000) / ts(state) - now) };
}
export function triesNow(state, now = Date.now()) {
  const t = state.tower; const ms = (TOWER.tryMinutes * 60000) / ts(state); const r = regen(t.tries, TOWER.triesMax, t.triesAt, ms, now);
  t.tries = r.count; t.triesAt = r.stamp; return { tries: t.tries, nextIn: r.stamp == null ? 0 : Math.max(0, r.stamp + ms - now) };
}

// ---------- dungeon: portali ----------
export function portalLock(state, id) {
  const p = PORTAL_MAP[id]; if (!p) return 'Portale non valido';
  if (state.player.level < p.minLv) return `Livello ${p.minLv}`;
  if (id > 1 && !(state.dungeon.cleared[id - 1] > 0)) return `Sconfiggi ${PORTAL_MAP[id - 1].name}`;
  return '';
}
export const portalOpen = (state, id) => !portalLock(state, id);
const dungeonLevel = (state, p) => clamp(state.player.level, p.minLv, p.minLv + DUNGEON.levelRange);
const floorPower = (f) => DUNGEON.powerBase + DUNGEON.powerPerFloor * f;
function makeDoors(floors) {
  const doors = [];
  for (let f = 0; f < floors - 1; f++) {
    const types = Object.keys(DUNGEON.doorWeights); const a = pickWeighted(types, (t) => DUNGEON.doorWeights[t]);
    let b = pickWeighted(types.filter((t) => t !== a), (t) => DUNGEON.doorWeights[t]);
    if (f === floors - 2 && a !== 'heal' && b !== 'heal') b = 'heal'; // prima del boss c'è sempre una porta di cura
    if (f === 0 && a === 'heal') b = 'fight';
    doors.push([a, b]);
  }
  return doors;
}
export function startDungeon(state, portalId, now = Date.now()) {
  const lock = portalLock(state, portalId); if (lock) return { error: lock };
  if (state.dungeon.run) return { error: 'Hai già un dungeon in corso' };
  const k = keysNow(state, now); if (k.keys < 1) return { error: 'Nessuna chiave: si ricarica una ogni 3 ore' };
  const wasFull = state.dungeon.keys >= DUNGEON.keysMax; state.dungeon.keys -= 1; if (wasFull || state.dungeon.keyAt == null) state.dungeon.keyAt = now;
  const floors = portalFloors(portalId);
  state.dungeon.run = { portal: portalId, floor: 0, floors, hero: 1, comps: {}, doors: makeDoors(floors), acc: { xp: 0, gold: 0, mats: 0 }, loot: [], log: [], startedAt: now, over: null };
  for (const sub of state.team.owned) state.dungeon.run.comps[sub] = 1;
  track(state, 'dungeonRuns'); return { ok: true };
}
// Unità giocatore e riserve per un combattimento del dungeon
function squadFor(state, run, ctx) {
  const hero = playerUnit(state, state.settings.posture); const all = activeCompanions(state, ctx);
  const comps = []; const fr = [];
  all.forEach((u) => { const f = run ? run.comps[u.sub] : 1; if (f > 0) { comps.push(u); fr.push(f); } });
  return { hero, comps, fr };
}
function applyResult(state, run, f, comps) {
  if (!f.win) return;
  const lost = f.heroFell; run.hero = lost ? DUNGEON.savedHp : clamp(f.heroFrac, 0.01, 1);
  comps.forEach((c, i) => { run.comps[c.sub] = f.compFrac[i]; });
}
function addAcc(run, xp, gold, mats) { run.acc.xp += xp; run.acc.gold += gold; run.acc.mats += mats; }
function floorReward(state, p, f, mult = 1) {
  const L = dungeonLevel(state, p); const base = xpToNext(L) * DUNGEON.floorXp * (1 + 0.06 * f) * mult;
  return { xp: Math.round(base), gold: Math.round(goldPerLevel(L) * DUNGEON.floorGold * (1 + 0.06 * f) * mult), mats: Math.round((2 + p.id) * mult) };
}
function chestItem(state, p, f, boost = 0) {
  const stats = computeStats(state).stats; const il = Math.min(ILVL_CAP, p.minLv + randInt(0, DUNGEON.levelRange));
  return generateItem({ ilvl: il, minRarity: boost ? 'raro' : null, luck: stats.FOR + 40 * boost, ctx: { sub: state.player.subclass, lvl: state.player.level, mates: state.team.owned } });
}
// Passa dalla porta scelta (0 o 1). Restituisce { fight?, type, ended? }
export function stepDungeon(state, doorIdx, now = Date.now()) {
  const run = state.dungeon.run; if (!run || run.over) return { error: 'Nessun dungeon in corso' };
  const p = PORTAL_MAP[run.portal]; const zone = ZONE_MAP[p.zone]; const isBoss = run.floor >= run.floors - 1;
  const type = isBoss ? 'boss' : (run.doors[run.floor] || ['fight', 'fight'])[doorIdx === 1 ? 1 : 0];
  const out = { type, floor: run.floor + 1, floors: run.floors };
  if (type === 'heal') {
    run.hero = Math.min(1, run.hero + DUNGEON.healPct);
    for (const sub of Object.keys(run.comps)) run.comps[sub] = run.comps[sub] <= 0 ? DUNGEON.reviveHp : Math.min(1, run.comps[sub] + DUNGEON.healPct);
    run.log.push({ floor: run.floor + 1, type }); run.floor += 1; return out;
  }
  if (type === 'treasure') {
    const r = floorReward(state, p, run.floor, 1.2); const it = chestItem(state, p, run.floor, 1);
    addAcc(run, r.xp, Math.round(r.gold * (1 + DUNGEON.treasureGold * 4)), r.mats * 2); run.loot.push(it); out.item = it; out.reward = r;
    run.log.push({ floor: run.floor + 1, type }); run.floor += 1; return out;
  }
  // combattimento
  const lvl = dungeonLevel(state, p); const power = floorPower(run.floor);
  const squad = squadFor(state, run, 'dungeon'); let enc;
  if (isBoss) {
    enc = buildBoss(zone, lvl, DUNGEON.bossChallenge(p.id)); enc.units.forEach((u) => { u.maxHp = Math.round(u.maxHp * DUNGEON.bossMul); u.atk *= DUNGEON.bossMul; });
  } else {
    enc = buildEncounter(zone, type === 'elite' ? 'caccia' : 'normale', state.player.level, false, { level: lvl, powerMul: power * (type === 'elite' ? DUNGEON.eliteMul : 1) });
  }
  const f = simulate(squad.hero, enc.units, { log: true, companions: squad.comps, summon: enc.summon, heroHp: run.hero, compHp: squad.fr });
  const title = `${p.name} · ${isBoss ? 'Boss finale' : `Piano ${run.floor + 1}/${run.floors}`}`;
  out.fight = { kind: isBoss ? 'boss' : 'mission', win: f.win, events: f.events, zoneId: zone.id, title, enemies: enc.units.map(unitMeta), hero: heroMeta(state, squad.hero), companions: squad.comps.map((u) => companionMeta(u)) };
  out.win = f.win;
  if (f.win) {
    track(state, 'kills', enc.units.length); for (const u of enc.units) discover(state, `b:${u.bk}`);
    applyResult(state, run, f, squad.comps);
    if (!isBoss) {
      const r = floorReward(state, p, run.floor, type === 'elite' ? DUNGEON.eliteBonus : 1); addAcc(run, r.xp, r.gold, r.mats); out.reward = r;
      if (type === 'elite') { const it = chestItem(state, p, run.floor, 1); run.loot.push(it); out.item = it; }
      run.log.push({ floor: run.floor + 1, type }); run.floor += 1;
    } else finishDungeon(state, 'win', out, now);
  } else finishDungeon(state, 'lose', out, now);
  return out;
}
function giveItems(state, items, res) {
  for (const it of items) {
    if (state.bag.length < INVENTORY_CAP) { state.bag.push(it); res.items.push(it); onItemAcquired(state, it); }
    else { const v = sellValue(it); state.player.gold += v; res.sold.count += 1; res.sold.gold += v; }
  }
}
// Chiude la run (vittoria, sconfitta o ritirata) e assegna le ricompense
export function finishDungeon(state, how, out = {}, now = Date.now()) {
  const run = state.dungeon.run; if (!run) return null; const p = PORTAL_MAP[run.portal]; const zone = ZONE_MAP[p.zone]; const stats = computeStats(state).stats;
  const mult = how === 'win' ? 1 : how === 'retreat' ? DUNGEON.retreatPct : DUNGEON.defeatPct;
  const res = { how, portal: p.id, name: p.name, floorsDone: run.floor, floors: run.floors, xp: Math.round(run.acc.xp * mult), gold: Math.round(run.acc.gold * mult), mats: Math.round(run.acc.mats * mult), items: [], sold: { count: 0, gold: 0 }, mythic: null, first: false, levelFrom: state.player.level, levelUps: 0 };
  const firstClear = !(state.dungeon.cleared[p.id] > 0);
  if (how === 'win') {
    res.first = firstClear; const L = Math.max(state.player.level, p.minLv);
    res.xp += Math.round(xpToNext(state.player.level) * (firstClear ? DUNGEON.firstXp : DUNGEON.repeatXp) * (1 + 0.08 * p.id));
    res.gold += Math.round(goldPerLevel(L) * (firstClear ? DUNGEON.firstGold : DUNGEON.repeatGold));
    const il = Math.min(ILVL_CAP, p.minLv + 12); const ctx = { sub: state.player.subclass, lvl: state.player.level, mates: state.team.owned };
    const loot = [generateItem({ ilvl: il, rarityId: 'epico', luck: stats.FOR, ctx }), generateItem({ ilvl: il, rarityId: 'leggendario', luck: stats.FOR, ctx })];
    if (firstClear || chance(DUNGEON.repeatMythic)) { const m = generateItem({ ilvl: il, rarityId: 'mitico', ctx }); loot.push(m); res.mythic = m; }
    // v0.12: dopo la prima Rinascita i portali dal 3° in poi danno anche un pezzo Ascesi; i portali 5 e 10 la prima volta danno l'arma firma
    if (rebirthsOf(state) >= 1 && p.id >= ASC_DROP.dungeonMinPortal) { const a = rollAscesi(state, firstClear ? 1 : ASC_DROP.dungeonRepeat, il, stats.FOR); if (a) { loot.push(a); res.ascesi = a; } }
    { const g = rollSignature(state, firstClear && SIG_DROP.dungeonFirstPortals.includes(p.id) ? 1 : SIG_DROP.dungeonRepeat, il); if (g) { loot.push(g); res.signature = g; } }
    giveItems(state, [...run.loot, ...loot], res);
    state.dungeon.cleared[p.id] = (state.dungeon.cleared[p.id] || 0) + 1; trackMax(state, 'dungeonBest', Math.max(...Object.keys(state.dungeon.cleared).map(Number)));
    track(state, 'dungeonWins'); res.unlockedNext = p.id < PORTALS.length && firstClear ? p.id + 1 : null;
  } else if (how === 'retreat') giveItems(state, run.loot, res);
  const pl = state.player; pl.gold += res.gold; pl.materials[zone.material.id] = (pl.materials[zone.material.id] || 0) + res.mats; res.levelUps = addXp(pl, res.xp); res.levelTo = pl.level; res.mountUp = gainMountXp(state, res.xp);
  state.dungeon.run = null; out.ended = res; return res;
}
export function retreatDungeon(state) { return finishDungeon(state, 'retreat'); }

// ---------- Torre infinita ----------
export function towerFloorInfo(floor) {
  const boss = floor % TOWER.bossEvery === 0; const zoneId = (Math.floor((floor - 1) / 10) % 12) + 1; const lvl = Math.round(clamp(TOWER.lvBase + floor * TOWER.lvPerFloor, TOWER.lvBase, TOWER.lvMax));
  return { floor, boss, zoneId, lvl, power: TOWER.powerBase + TOWER.powerPerFloor * floor, mythic: boss && floor % TOWER.mythicEvery === 0, challenge: TOWER.bossChallengeBase + Math.floor(floor / 10) };
}
export function climbTower(state, now = Date.now()) {
  const t = state.tower; const tr = triesNow(state, now); if (tr.tries < 1) return { error: 'Nessun tentativo: se ne ricarica uno ogni 10 minuti' };
  const was = t.tries >= TOWER.triesMax; t.tries -= 1; if (was || t.triesAt == null) t.triesAt = now;
  const info = towerFloorInfo(t.floor); const zone = ZONE_MAP[info.zoneId]; const squad = squadFor(state, null, 'torre');
  let enc;
  if (info.boss) { enc = buildBoss(zone, info.lvl, info.challenge); enc.units.forEach((u) => { u.maxHp = Math.round(u.maxHp * TOWER.bossMul); u.atk *= TOWER.bossMul; }); }
  else enc = buildEncounter(zone, 'lunga', state.player.level, false, { level: info.lvl, powerMul: info.power });
  const f = simulate(squad.hero, enc.units, { log: true, companions: squad.comps, summon: enc.summon });
  const res = { ok: true, win: f.win, floor: info.floor, info, items: [], sold: { count: 0, gold: 0 }, xp: 0, gold: 0, levelFrom: state.player.level, levelUps: 0,
    fight: { kind: info.boss ? 'boss' : 'mission', win: f.win, events: f.events, zoneId: zone.id, title: `Torre · Piano ${info.floor}${info.boss ? ' · Boss' : ''}`, enemies: enc.units.map(unitMeta), hero: heroMeta(state, squad.hero), companions: squad.comps.map((u) => companionMeta(u)) } };
  if (f.win) {
    track(state, 'kills', enc.units.length); for (const u of enc.units) discover(state, `b:${u.bk}`);
    const mult = info.boss ? 4 : 1; const pl = state.player;
    res.xp = Math.round(xpToNext(pl.level) * TOWER.floorXp * (1 + info.floor * 0.02) * mult); res.gold = Math.round(goldPerLevel(pl.level) * TOWER.floorGold * (1 + info.floor * 0.02) * mult);
    pl.gold += res.gold; res.levelUps = addXp(pl, res.xp); res.levelTo = pl.level; res.mountUp = gainMountXp(state, res.xp);
    const ctx = { sub: pl.subclass, lvl: pl.level, mates: state.team.owned }; const stats = computeStats(state).stats; const il = Math.min(ILVL_CAP, Math.max(20, info.lvl));
    const loot = [];
    if (info.boss) { const a = rollAscesi(state, info.mythic ? 1 : ASC_DROP.towerBoss, il, stats.FOR); if (a) { loot.push(a); res.ascesi = a; } }
    if (info.boss && info.floor % SIG_DROP.towerEvery === 0) { const g = rollSignature(state, SIG_DROP.towerChance, il); if (g) { loot.push(g); res.signature = g; } }
    if (info.boss) { loot.push(generateItem({ ilvl: il, rarityId: 'leggendario', luck: stats.FOR, ctx })); if (info.mythic) loot.push(generateItem({ ilvl: il, rarityId: 'mitico', ctx })); }
    else if (chance(0.25)) loot.push(generateItem({ ilvl: il, minRarity: 'raro', luck: stats.FOR, ctx }));
    for (const it of loot) { if (state.bag.length < INVENTORY_CAP) { state.bag.push(it); res.items.push(it); onItemAcquired(state, it); } else { const v = sellValue(it); pl.gold += v; res.sold.count += 1; res.sold.gold += v; } }
    t.best = Math.max(t.best, info.floor); t.floor = info.floor + 1; trackMax(state, 'towerBest', t.best);
  }
  state.stats[f.win ? 'wins' : 'losses'] += 1; return res;
}
// Utile ai test: simula una run intera con una strategia semplice (cura se sotto il 50%, altrimenti tesoro o scontro normale)
export function autoRun(state, now = 1e12) {
  let guard = 0; let last = null;
  while (state.dungeon.run && guard++ < 60) {
    const r = state.dungeon.run; const d = r.doors[r.floor] || ['fight', 'fight']; const weak = r.hero < 0.5;
    let idx = 0; if (weak && d.includes('heal')) idx = d.indexOf('heal'); else idx = d.indexOf('treasure') >= 0 ? d.indexOf('treasure') : d.indexOf('fight') >= 0 ? d.indexOf('fight') : 0;
    const o = stepDungeon(state, idx, now); if (o.error) return o; last = o;
  }
  return { ended: last && last.ended, floors: last && last.floor };
}
