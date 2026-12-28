// Missioni a timer con scontri PvM: avvio, avanzamento, riscossione (anche offline), ripetizione e boss di zona
import { ZONE_MAP, TYPE_MAP, MISSION_EVENTS, EVENT_CHANCE, MAX_CYCLES_PER_CLAIM, MAX_ZONE, ORIENT_MAP, RISK, zoneVisible } from '../data/missions.js';
import { roman } from '../data/prestige.js';
import { BALANCE, challengeMul } from '../data/enemies.js';
import { RARITY_MAP, INVENTORY_CAP, ILVL_CAP } from '../data/items.js';
import { computeStats, offlineCapMs } from './stats.js';
import { rollLoot, generateItem, rollAscesi, rollSignature } from './loot.js';
import { ASC_DROP, SIG_DROP } from '../data/prestige.js';
import { addXp, missionSlotCount, sellValue } from './progression.js';
import { playerUnit, buildEncounter, buildBoss, simulate, unitMeta, heroMeta, companionMeta } from './combat.js';
import { activeCompanions } from './companions.js';
import { onItemAcquired } from './acquire.js';
import { gainMountXp } from './mounts.js';
import { discover } from './archive.js';
import { track } from './track.js';
import { randInt, randRange, chance, pick, uid } from '../core/rng.js';
export const missionDurationMs = (type, mods, timeScale = 1) => (type.mins * 60000 * (1 - mods.timeRed / 100)) / (timeScale || 1);
export const freeSlots = (state) => missionSlotCount(state.player) - state.missions.length;
// Una zona è aperta se hai il livello e hai sconfitto il boss della zona precedente
export const zoneLockReason = (state, zoneId) => {
  const zone = ZONE_MAP[zoneId]; if (!zone) return 'Zona non valida';
  if (!zoneVisible(state, zone)) return `Richiede l’Ascesa ${roman(zone.needRebirth)}`;
  if (state.player.level < zone.minLv) return `Richiede livello ${zone.minLv}`;
  if (zoneId > (state.zoneMax || 1)) return `Sconfiggi il boss di ${ZONE_MAP[zoneId - 1].name}`;
  return '';
};
export const zoneOpen = (state, zoneId) => !zoneLockReason(state, zoneId);
// Più sali di livello dentro una zona, più tipi di missione si sbloccano (e la modalità rischiosa)
export const typeLockReason = (state, zoneId, typeId) => {
  const zone = ZONE_MAP[zoneId]; const t = TYPE_MAP[typeId]; const need = zone.minLv + (t.unlockOff || 0);
  return state.player.level < need ? `Livello ${need}` : '';
};
export const riskLockReason = (state, zoneId) => { const need = ZONE_MAP[zoneId].minLv + RISK.unlockOff; return state.player.level < need ? `Livello ${need}` : ''; };
export function canStart(state, zoneId, typeId, risk = false) {
  const zone = ZONE_MAP[zoneId];
  if (!zone || !TYPE_MAP[typeId]) return { ok: false, reason: 'Missione non valida' };
  const lock = zoneLockReason(state, zoneId); if (lock) return { ok: false, reason: lock };
  const tl = typeLockReason(state, zoneId, typeId); if (tl) return { ok: false, reason: tl };
  if (risk && riskLockReason(state, zoneId)) return { ok: false, reason: 'Modalità rischiosa non ancora sbloccata' };
  if (freeSlots(state) <= 0) return { ok: false, reason: 'Nessuno slot libero' };
  return { ok: true };
}
export function startMission(state, zoneId, typeId, now = Date.now(), opts = {}) {
  const risk = !!opts.risk; const orient = ORIENT_MAP[opts.orient] ? opts.orient : 'bil';
  if (!canStart(state, zoneId, typeId, risk).ok) return null;
  const { mods } = computeStats(state);
  const slot = { id: uid(), zone: zoneId, type: typeId, start: now, orient, risk,
    dur: Math.max(300, missionDurationMs(TYPE_MAP[typeId], mods, state.settings.timeScale)), repeat: false };
  state.missions.push(slot);
  return slot;
}
export function rescaleMissions(state, prevScale, nextScale, now = Date.now()) {
  if (!prevScale || !nextScale || prevScale === nextScale) return;
  const ratio = prevScale / nextScale;
  for (const m of state.missions) { const frac = (now - m.start) / m.dur; m.dur = Math.max(300, m.dur * ratio); m.start = now - frac * m.dur; }
  const job = state.forge && state.forge.job;
  if (job) { const frac = (now - job.start) / job.dur; job.dur = Math.max(300, job.dur * ratio); job.start = now - frac * job.dur; }
  for (const k of Object.keys(state.bossCd || {})) if (state.bossCd[k] > now) state.bossCd[k] = now + (state.bossCd[k] - now) * ratio;
  for (const d of (state.mine && state.mine.digs) || []) { const frac = (now - d.start) / d.dur; d.dur = Math.max(300, d.dur * ratio); d.start = now - frac * d.dur; }
  for (const m of Object.values(state.mounts.owned)) if (m.stage === 0) { const frac = (now - m.hatchStart) / m.dur; m.dur = Math.max(300, m.dur * ratio); m.hatchStart = now - frac * m.dur; }
}
export function slotStatus(slot, state, now = Date.now()) {
  const { mods } = computeStats(state); const cap = offlineCapMs(mods);
  const elapsed = Math.max(0, now - slot.start); const capped = Math.min(elapsed, cap); const isCapped = elapsed >= cap;
  let cycles = slot.repeat ? Math.floor(capped / slot.dur) : (elapsed >= slot.dur ? 1 : 0);
  cycles = Math.min(cycles, MAX_CYCLES_PER_CLAIM);
  let pct; let remaining;
  if (!slot.repeat) { pct = Math.min(1, elapsed / slot.dur); remaining = Math.max(0, slot.dur - elapsed); }
  else if (isCapped) { pct = 1; remaining = 0; }
  else { pct = (capped % slot.dur) / slot.dur; remaining = slot.dur - (capped % slot.dur); }
  return { cycles, pct, remaining, isCapped, claimable: cycles >= 1 };
}
export const claimableCount = (state, now = Date.now()) => state.missions.filter((m) => slotStatus(m, state, now).claimable).length;
const lootCtx = (state) => ({ sub: state.player.subclass, lvl: state.player.level, mates: state.team.owned });
function giveLoot(state, loot, res) {
  loot.sort((a, b) => RARITY_MAP[b.rarity].index - RARITY_MAP[a.rarity].index || b.ilvl - a.ilvl);
  for (const item of loot) {
    if (state.bag.length < INVENTORY_CAP) { state.bag.push(item); res.items.push(item); onItemAcquired(state, item); }
    else { const v = sellValue(item); state.player.gold += v; res.sold.count += 1; res.sold.gold += v; track(state, 'goldEarned', v); }
  }
}
function buildFight(state, kind, win, events, zoneId, title, units, hero, comps) {
  return { kind, win, events, zoneId, title, enemies: units.map(unitMeta), hero: heroMeta(state, hero), companions: comps.map((u) => companionMeta(u)) };
}
export function claimMission(state, slotId, now = Date.now(), sessionStart = now) {
  const idx = state.missions.findIndex((m) => m.id === slotId);
  if (idx < 0) return null;
  const slot = state.missions[idx]; const st = slotStatus(slot, state, now);
  if (!st.claimable) return null;
  const zone = ZONE_MAP[slot.zone]; const type = TYPE_MAP[slot.type];
  const { stats, mods } = computeStats(state); const p = state.player;
  const hero = playerUnit(state, state.settings.posture); const comps = activeCompanions(state, type.id);
  const orient = ORIENT_MAP[slot.orient] || ORIENT_MAP.bil; const risk = !!slot.risk; const rm = (k) => orient[k] * (risk ? RISK[k] : 1);
  const res = { zoneId: zone.id, typeId: type.id, orient: orient.id, risk, cycles: st.cycles, offlineCycles: 0, xp: 0, gold: 0, mats: 0,
    materialName: zone.material.name, events: [], eventCount: 0, items: [], sold: { count: 0, gold: 0 },
    wins: 0, losses: 0, fight: null, companionUsed: false, levelFrom: p.level, levelTo: p.level };
  const loot = [];
  for (let i = 1; i <= st.cycles; i++) {
    const offline = slot.start + i * slot.dur <= sessionStart;
    const offMult = offline ? 1 + mods.offlinePct / 100 : 1;
    if (offline) res.offlineCycles += 1;
    const enc = buildEncounter(zone, type.id, p.level, risk);
    const f = simulate(hero, enc.units, { log: i === st.cycles, companions: comps });
    if (f.companionUsed) res.companionUsed = true;
    if (f.win) { res.wins += 1; track(state, 'kills', enc.units.length); for (const u of enc.units) discover(state, `b:${u.bk}`); } else res.losses += 1;
    if (i === st.cycles) res.fight = buildFight(state, 'mission', f.win, f.events, zone.id, `${type.name} · ${zone.name}`, enc.units, hero, comps);
    const pen = f.win ? 1 : (risk ? RISK.lossPct : BALANCE.lossRewardPct);
    let xp = zone.xp * type.xpMul * (1 + mods.xpPct / 100) * offMult * pen * rm('xp');
    let gold = zone.gold * type.goldMul * (1 + mods.goldPct / 100) * offMult * randRange(0.9, 1.1) * pen * rm('gold');
    let mats = randInt(1, 3) * type.matMul * (1 + mods.matPct / 100) * offMult * (f.win ? 1 : 0.5) * rm('mat'); let extraRolls = 0;
    if (chance(EVENT_CHANCE)) {
      const ev = pick(MISSION_EVENTS);
      if (ev.gold) gold *= ev.gold; if (ev.xp) xp *= ev.xp; if (ev.mat) mats *= ev.mat; if (ev.roll && f.win) extraRolls += ev.roll;
      res.eventCount += 1; if (res.events.length < 4) res.events.push(ev.text);
    }
    res.xp += Math.round(xp); res.gold += Math.round(gold); res.mats += Math.round(mats);
    const bonusRolls = orient.rolls + (risk ? RISK.rolls : 0);
    const lootType = f.win ? { ...type, rolls: type.rolls + bonusRolls } : { ...type, rolls: Math.max(1, Math.ceil(type.rolls / 2)), guarantee: null };
    loot.push(...rollLoot({ zone, type: lootType, mods, luck: stats.FOR + orient.luck, extraRolls, ctx: lootCtx(state) }));
  }
  p.gold += res.gold; track(state, 'goldEarned', res.gold);
  p.materials[zone.material.id] = (p.materials[zone.material.id] || 0) + res.mats;
  res.levelUps = addXp(p, res.xp); res.levelTo = p.level; res.mountUp = gainMountXp(state, res.xp);
  giveLoot(state, loot, res);
  if (slot.repeat) { if (now - slot.start >= offlineCapMs(mods)) slot.start = now; else slot.start += st.cycles * slot.dur; }
  else state.missions.splice(idx, 1);
  state.stats.missionsDone += st.cycles; state.stats.wins += res.wins; state.stats.losses += res.losses;
  track(state, 'missions', st.cycles); track(state, 'wins', res.wins);
  return res;
}
export function cancelMission(state, slotId) {
  const idx = state.missions.findIndex((m) => m.id === slotId);
  if (idx >= 0) state.missions.splice(idx, 1);
}
export function previewRewards(zone, type, mods, orientId = 'bil', risk = false) {
  const o = ORIENT_MAP[orientId] || ORIENT_MAP.bil; const rm = (k) => o[k] * (risk ? RISK[k] : 1);
  const xp = Math.round(zone.xp * type.xpMul * (1 + mods.xpPct / 100) * rm('xp'));
  const gold = Math.round(zone.gold * type.goldMul * (1 + mods.goldPct / 100) * rm('gold'));
  return { xp, gold, matLo: Math.round(type.matMul * (1 + mods.matPct / 100) * rm('mat')), matHi: Math.round(3 * type.matMul * (1 + mods.matPct / 100) * rm('mat')),
    rolls: type.rolls + mods.extraRolls + o.rolls + (risk ? RISK.rolls : 0) };
}
// ---------- Boss di zona ----------
export function bossStatus(state, zoneId, now = Date.now()) {
  const cd = (state.bossCd || {})[zoneId] || 0;
  return { ready: now >= cd, remaining: Math.max(0, cd - now), kills: (state.bossKills || {})[zoneId] || 0, unlocked: (state.bossLevel || {})[zoneId] || 1, best: (state.bossBest || {})[zoneId] || 0 };
}
export const bossChallengeRewardMul = (n) => 1 + 0.35 * (Math.max(1, n) - 1);
export function fightBoss(state, zoneId, now = Date.now(), challenge = 1) {
  const zone = ZONE_MAP[zoneId]; const p = state.player;
  if (!zone) return { error: 'Zona non valida' };
  const lock = zoneLockReason(state, zoneId); if (lock) return { error: lock };
  const bs = bossStatus(state, zoneId, now);
  if (!bs.ready) return { error: 'Il boss si sta ancora riprendendo' };
  challenge = Math.max(1, Math.min(BALANCE.maxChallenge, Math.floor(challenge) || 1)); if (challenge > bs.unlocked) return { error: 'Livello di sfida non ancora sbloccato' };
  const { stats, mods } = computeStats(state); const hero = playerUnit(state, state.settings.posture); const comps = activeCompanions(state, 'boss');
  const enc = buildBoss(zone, p.level, challenge); const f = simulate(hero, enc.units, { log: true, companions: comps, summon: enc.summon });
  const ts = state.settings.timeScale || 1; track(state, 'bossFights');
  const res = { ok: true, win: f.win, zoneId, challenge, firstClear: false, firstKill: false, xp: 0, gold: 0, mats: 0, materialName: zone.material.name, items: [], sold: { count: 0, gold: 0 },
    levelFrom: p.level, levelTo: p.level, levelUps: 0, companionUsed: f.companionUsed,
    fight: buildFight(state, 'boss', f.win, f.events, zoneId, `Boss · ${zone.boss}${challenge > 1 ? ` · Sfida ${challenge}` : ''}`, enc.units, hero, comps) };
  if (f.win) {
    res.firstKill = !bs.kills; res.firstClear = challenge > (state.bossBest[zoneId] || 0); track(state, 'bossKills'); track(state, 'kills'); for (const u of enc.units) discover(state, `b:${u.bk}`);
    const rm = bossChallengeRewardMul(challenge);
    res.xp = Math.round(zone.xp * BALANCE.bossXpMul * (1 + mods.xpPct / 100) * rm); res.gold = Math.round(zone.gold * BALANCE.bossGoldMul * (1 + mods.goldPct / 100) * rm);
    res.mats = Math.round(BALANCE.bossMats * randRange(1, 1.4) * (1 + mods.matPct / 100));
    p.gold += res.gold; track(state, 'goldEarned', res.gold); p.materials[zone.material.id] = (p.materials[zone.material.id] || 0) + res.mats;
    res.levelUps = addXp(p, res.xp); res.levelTo = p.level; res.mountUp = gainMountXp(state, res.xp);
    const ctx = lootCtx(state);
    const il = Math.min(ILVL_CAP, zone.maxLv + 2 * (challenge - 1)); // ogni livello di sfida dà oggetti di livello più alto
    const loot = [generateItem({ ilvl: il, minRarity: 'epico', rarityId: res.firstClear ? 'leggendario' : null, luck: stats.FOR, ctx }),
      generateItem({ ilvl: il, minRarity: res.firstClear ? 'epico' : 'raro', luck: stats.FOR, ctx })];
    // Dopo la prima Rinascita i livelli di sfida alti possono dare equipaggiamento Ascesi; dalla sfida 6 anche armi firma
    if (challenge >= ASC_DROP.bossMinChallenge) { const a = rollAscesi(state, Math.min(ASC_DROP.bossMax, ASC_DROP.bossBase + ASC_DROP.bossPerLevel * (challenge - ASC_DROP.bossMinChallenge)), il, stats.FOR); if (a) { loot.push(a); res.ascesi = a; } }
    if (challenge >= SIG_DROP.bossMinChallenge) { const g = rollSignature(state, Math.min(SIG_DROP.bossMax, SIG_DROP.bossBase + SIG_DROP.bossPerLevel * (challenge - SIG_DROP.bossMinChallenge)), il); if (g) { loot.push(g); res.signature = g; } }
    giveLoot(state, loot, res);
    state.bossKills[zoneId] = bs.kills + 1; state.bossCd[zoneId] = now + (BALANCE.bossCooldownMin * 60000) / ts;
    if (res.firstClear) state.bossBest[zoneId] = challenge;
    if (challenge >= bs.unlocked && challenge < BALANCE.maxChallenge) { state.bossLevel[zoneId] = challenge + 1; res.unlockedChallenge = challenge + 1; }
    if (zoneId === (state.zoneMax || 1) && zoneId < MAX_ZONE) { state.zoneMax = zoneId + 1; res.unlockedZone = zoneId + 1; }
  } else state.bossCd[zoneId] = now + (BALANCE.bossLossCooldownMin * 60000) / ts;
  state.stats[f.win ? 'wins' : 'losses'] += 1;
  return res;
}
