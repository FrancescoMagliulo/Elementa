// Missioni a timer: avvio, avanzamento, riscossione (anche offline) e ripetizione automatica
import { ZONE_MAP, TYPE_MAP, MISSION_EVENTS, EVENT_CHANCE, MAX_CYCLES_PER_CLAIM } from '../data/missions.js';
import { RARITY_MAP, INVENTORY_CAP } from '../data/items.js';
import { computeStats, offlineCapMs } from './stats.js';
import { rollLoot } from './loot.js';
import { addXp, missionSlotCount, sellValue } from './progression.js';
import { randInt, randRange, chance, pick, uid } from '../core/rng.js';

export function missionDurationMs(type, mods, timeScale = 1) {
  return (type.mins * 60000 * (1 - mods.timeRed / 100)) / (timeScale || 1);
}

export function freeSlots(state) {
  return missionSlotCount(state.player) - state.missions.length;
}

export function canStart(state, zoneId, typeId) {
  const zone = ZONE_MAP[zoneId];
  if (!zone || !TYPE_MAP[typeId]) return { ok: false, reason: 'Missione non valida' };
  if (state.player.level < zone.minLv) return { ok: false, reason: `Richiede livello ${zone.minLv}` };
  if (freeSlots(state) <= 0) return { ok: false, reason: 'Nessuno slot libero' };
  return { ok: true };
}

// Da chiamare dentro mutate()
export function startMission(state, zoneId, typeId, now = Date.now()) {
  const check = canStart(state, zoneId, typeId);
  if (!check.ok) return null;
  const { mods } = computeStats(state);
  const slot = {
    id: uid(),
    zone: zoneId,
    type: typeId,
    start: now,
    dur: Math.max(300, missionDurationMs(TYPE_MAP[typeId], mods, state.settings.timeScale)),
    repeat: false,
  };
  state.missions.push(slot);
  return slot;
}

// Cambia la velocità dei timer anche per le missioni già in corso (strumento di test)
export function rescaleMissions(state, prevScale, nextScale, now = Date.now()) {
  if (!prevScale || !nextScale || prevScale === nextScale) return;
  for (const m of state.missions) {
    const frac = (now - m.start) / m.dur;
    m.dur = Math.max(300, (m.dur * prevScale) / nextScale);
    m.start = now - frac * m.dur;
  }
}

// Stato di avanzamento di uno slot
export function slotStatus(slot, state, now = Date.now()) {
  const { mods } = computeStats(state);
  const cap = offlineCapMs(mods);
  const elapsed = Math.max(0, now - slot.start);
  const capped = Math.min(elapsed, cap);
  const isCapped = elapsed >= cap;
  let cycles;
  if (slot.repeat) cycles = Math.floor(capped / slot.dur);
  else cycles = elapsed >= slot.dur ? 1 : 0;
  cycles = Math.min(cycles, MAX_CYCLES_PER_CLAIM);

  let pct;
  let remaining;
  if (!slot.repeat) {
    pct = Math.min(1, elapsed / slot.dur);
    remaining = Math.max(0, slot.dur - elapsed);
  } else if (isCapped) {
    pct = 1;
    remaining = 0;
  } else {
    pct = (capped % slot.dur) / slot.dur;
    remaining = slot.dur - (capped % slot.dur);
  }
  return { cycles, pct, remaining, isCapped, claimable: cycles >= 1 };
}

export function claimableCount(state, now = Date.now()) {
  return state.missions.filter((m) => slotStatus(m, state, now).claimable).length;
}

// Da chiamare dentro mutate(). Restituisce il riepilogo oppure null.
export function claimMission(state, slotId, now = Date.now(), sessionStart = now) {
  const idx = state.missions.findIndex((m) => m.id === slotId);
  if (idx < 0) return null;
  const slot = state.missions[idx];
  const st = slotStatus(slot, state, now);
  if (!st.claimable) return null;

  const zone = ZONE_MAP[slot.zone];
  const type = TYPE_MAP[slot.type];
  const { stats, mods } = computeStats(state);
  const p = state.player;

  const res = {
    zoneId: zone.id, typeId: type.id, cycles: st.cycles, offlineCycles: 0,
    xp: 0, gold: 0, mats: 0, materialName: zone.material.name,
    events: [], eventCount: 0,
    items: [], sold: { count: 0, gold: 0 },
    levelFrom: p.level, levelTo: p.level,
  };
  const loot = [];

  for (let i = 1; i <= st.cycles; i++) {
    const cycleEnd = slot.start + i * slot.dur;
    const offline = cycleEnd <= sessionStart;
    const offMult = offline ? 1 + mods.offlinePct / 100 : 1;
    if (offline) res.offlineCycles += 1;

    let xp = zone.xp * type.xpMul * (1 + mods.xpPct / 100) * offMult;
    let gold = zone.gold * type.goldMul * (1 + mods.goldPct / 100) * offMult * randRange(0.9, 1.1);
    let mats = randInt(1, 3) * type.matMul * (1 + mods.matPct / 100) * offMult;
    let extraRolls = 0;

    if (chance(EVENT_CHANCE)) {
      const ev = pick(MISSION_EVENTS);
      if (ev.gold) gold *= ev.gold;
      if (ev.xp) xp *= ev.xp;
      if (ev.mat) mats *= ev.mat;
      if (ev.roll) extraRolls += ev.roll;
      res.eventCount += 1;
      if (res.events.length < 4) res.events.push(ev.text);
    }

    res.xp += Math.round(xp);
    res.gold += Math.round(gold);
    res.mats += Math.round(mats);
    loot.push(...rollLoot({ zone, type, mods, luck: stats.FOR, extraRolls }));
  }

  // Applica le ricompense
  p.gold += res.gold;
  p.materials[zone.material.id] = (p.materials[zone.material.id] || 0) + res.mats;
  const levels = addXp(p, res.xp);
  res.levelTo = p.level;
  res.levelUps = levels;

  // Gli oggetti migliori entrano per primi nello zaino; se è pieno, il resto viene venduto
  loot.sort((a, b) => RARITY_MAP[b.rarity].index - RARITY_MAP[a.rarity].index || b.ilvl - a.ilvl);
  for (const item of loot) {
    if (state.bag.length < INVENTORY_CAP) {
      state.bag.push(item);
      res.items.push(item);
    } else {
      const v = sellValue(item);
      p.gold += v;
      res.sold.count += 1;
      res.sold.gold += v;
    }
  }

  // Aggiorna o libera lo slot
  if (slot.repeat) {
    if (now - slot.start >= offlineCapMs(mods)) slot.start = now;
    else slot.start += st.cycles * slot.dur;
  } else {
    state.missions.splice(idx, 1);
  }

  state.stats.missionsDone += st.cycles;
  return res;
}

export function cancelMission(state, slotId) {
  const idx = state.missions.findIndex((m) => m.id === slotId);
  if (idx >= 0) state.missions.splice(idx, 1);
}

// Anteprima delle ricompense per la schermata Missioni
export function previewRewards(zone, type, mods) {
  const xp = Math.round(zone.xp * type.xpMul * (1 + mods.xpPct / 100));
  const gold = Math.round(zone.gold * type.goldMul * (1 + mods.goldPct / 100));
  const matLo = Math.round(1 * type.matMul * (1 + mods.matPct / 100));
  const matHi = Math.round(3 * type.matMul * (1 + mods.matPct / 100));
  return { xp, gold, matLo, matHi, rolls: type.rolls + mods.extraRolls };
}
