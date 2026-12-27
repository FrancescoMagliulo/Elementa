// Scontri PvM automatici a turni. Il risultato è calcolato tutto qui (in futuro: sul server) e produce un
// elenco di eventi che l'interfaccia riproduce come "replay" (ui/battle.js).
// Formule (vedi GDD): danno = ATK × moltiplicatore × (1 − DEF/(DEF+100+10·livello attaccante)) × elemento × varianza × critico.
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { ZONE_ENEMIES, ENEMY_ROLES, ENCOUNTERS, BALANCE, enemyImage } from '../data/enemies.js';
import { computeStats } from './stats.js';
import { rand, randRange, pick } from '../core/rng.js';

export const POSTURES = {
  off: { name: 'Offensiva', dmg: 1.15, def: 0.9, desc: '+15% al danno che infliggi, -10% alla Difesa.' },
  bil: { name: 'Bilanciata', dmg: 1, def: 1, desc: 'Nessun bonus e nessun malus.' },
  dif: { name: 'Difensiva', dmg: 0.9, def: 1.15, desc: '-10% al danno che infliggi, +15% alla Difesa.' },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Vantaggio elementale: chi "batte" l'altro fa +25% di danno, chi subisce il vantaggio ne fa -20%
const elementMul = (att, def) => (ELEMENTS[att].beats === def ? 1.25 : ELEMENTS[def].beats === att ? 0.8 : 1);

export function playerUnit(state, posture = 'bil') {
  const { stats, mods } = computeStats(state); const p = state.player; const po = POSTURES[posture] || POSTURES.bil;
  return { id: 'p', side: 'p', name: p.name, element: p.element, lvl: p.level, sub: p.subclass, abil: SUBCLASSES[p.subclass].ability.name,
    maxHp: Math.round(stats.VIT), atk: stats.ATK, def: stats.DEF * po.def, vel: stats.VEL, crt: stats.CRT, crd: stats.CRD,
    sch: stats.SCH, fort: stats.FOR, dmgMul: po.dmg, mods };
}
export function enemyUnit(def, lvl, power, kind, idx, zoneId) {
  const r = ENEMY_ROLES[def.role]; const B = BALANCE; const elite = kind === 'elite';
  const g = 1 + lvl * B.grow;   // i livelli alti crescono più che linearmente, come l'equipaggiamento del giocatore
  const hp = Math.round((B.hpBase + B.hpLvl * lvl * g) * r.hp * power * (elite ? B.eliteHp : 1));
  return { id: `e${idx}`, side: 'e', name: def.name, element: def.element, lvl, kind, boss: kind === 'boss', heavy: def.heavy, role: def.role,
    maxHp: hp, atk: (B.atkBase + B.atkLvl * lvl * g) * r.atk * power * (elite ? B.eliteAtk : 1), def: (B.defBase + B.defLvl * lvl * g) * r.def,
    vel: 100 * r.vel, crt: 5, crd: 150, sch: 3 + r.sch, fort: 0, mods: null, img: enemyImage(zoneId, def.key) };
}
export function buildEncounter(zone, typeId, playerLevel) {
  const enc = ENCOUNTERS[typeId]; const lvl = Math.max(1, clamp(playerLevel, zone.minLv, zone.maxLv) + enc.lvOff);
  const mobs = ZONE_ENEMIES[zone.id].mobs; const list = [];
  for (let i = 0; i < enc.mobs; i++) list.push({ def: pick(mobs), kind: 'mob' });
  for (let i = 0; i < enc.elites; i++) list.splice(1, 0, { def: pick(mobs), kind: 'elite' });
  return { level: lvl, units: list.map((x, i) => enemyUnit(x.def, lvl, enc.power, x.kind, i, zone.id)) };
}
export function buildBoss(zone, playerLevel) {
  const lvl = clamp(playerLevel, zone.minLv, zone.maxLv) + BALANCE.bossLvOff;
  return { level: lvl, units: [enemyUnit(ZONE_ENEMIES[zone.id].boss, lvl, BALANCE.bossPower, 'boss', 0, zone.id)] };
}
export const unitMeta = (u) => ({ id: u.id, name: u.name, element: u.element, img: u.img || null, maxHp: u.maxHp, lvl: u.lvl, kind: u.kind || 'hero' });

export function simulate(player, enemies, { log = false, maxActions = 160 } = {}) {
  const P = { ...player, hp: player.maxHp, shield: 0, shieldT: 0, gauge: 0, cd: 0, st: {} };
  const E = enemies.map((e) => ({ ...e, hp: e.maxHp, shield: 0, gauge: 0, st: {}, acts: 0 }));
  const units = [P, ...E]; const ev = [];
  const snap = () => { const hp = {}; const sh = {}; for (const u of units) { hp[u.id] = u.hp; sh[u.id] = Math.round(u.shield); } return { hp, sh }; };
  const push = (o) => { if (log) ev.push({ ...o, ...snap() }); };
  const effVel = (u) => u.vel * (u.st.haste > 0 ? 1.2 : 1) * (u.st.slow > 0 ? 0.7 : 1);
  const effCrt = (u) => u.crt + (u.st.haste > 0 ? 10 : 0);
  const alive = () => E.filter((e) => e.hp > 0);

  function strike(a, d, mult, o = {}) {
    if (!o.sure && rand() * 100 < d.sch) { push({ k: 'miss', a: a.id, t: d.id, abil: o.abil }); return { miss: true, dmg: 0 }; }
    const defv = d.def * (1 - (o.pierce || 0));
    let dm = a.atk * mult * (1 - defv / (defv + 100 + 10 * a.lvl)) * elementMul(a.element, d.element) * (a.dmgMul || 1) * randRange(0.9, 1.1);
    if (a.mods) dm *= 1 + (a.mods.elemDmg[a.element] || 0) / 100;
    if (d.mods && d.mods.dmgRed) dm *= 1 - d.mods.dmgRed / 100;
    const crit = rand() * 100 < effCrt(a); if (crit) dm *= a.crd / 100;
    const lucky = a.fort > 0 && rand() * 100 < Math.min(15, a.fort / 10); if (lucky) dm *= 1.25;
    const dmg = Math.max(1, Math.round(dm));
    let absorbed = 0; if (d.shield > 0) { absorbed = Math.min(d.shield, dmg); d.shield -= absorbed; }
    d.hp = Math.max(0, d.hp - (dmg - absorbed));
    push({ k: 'hit', a: a.id, t: d.id, d: dmg, crit, lucky, em: elementMul(a.element, d.element), abs: absorbed > 0, kill: d.hp <= 0, abil: o.abil, heavy: !!o.heavy });
    if (a.mods && a.mods.slowChance && d.hp > 0 && rand() * 100 < a.mods.slowChance) { d.st.slow = 2; push({ k: 'status', t: d.id, text: 'Rallentato' }); }
    return { dmg, crit };
  }
  function heal(amt, label) {
    const before = P.hp; P.hp = Math.min(P.maxHp, P.hp + amt); push({ k: 'heal', a: 'p', amt: P.hp - before, abil: label });
  }
  function useAbility(tg) {
    const n = tg.length; const name = P.abil; const hpr = P.hp / P.maxHp; const hp = P.mods.healPct || 0;
    switch (P.sub) {
      case 'tempesta': { const m = n >= 3 ? 0.7 : n === 2 ? 0.85 : 1.1; tg.slice(0, 3).forEach((t, i) => strike(P, t, m, { abil: i === 0 ? name : undefined })); return true; }
      case 'falco': { const t = tg[0]; const low = t.hp / t.maxHp < 0.3; strike(P, t, 1, { pierce: 0.3, abil: name }); if (low && t.hp > 0) strike(P, t, 1, { pierce: 0.3 }); return true; }
      case 'cantore': { P.st.haste = 3; push({ k: 'buff', a: 'p', text: 'Velocità e Critico', abil: name }); strike(P, tg[0], 0.9); return true; }
      case 'guardiano': { if (P.shield > 0) return false; P.shield = Math.round(P.maxHp * 0.25); P.shieldT = 3; push({ k: 'shield', a: 'p', amt: P.shield, abil: name }); strike(P, tg[0], 0.7); return true; }
      case 'minatore': { const t = tg[0]; const r = strike(P, t, 1.3, { abil: name }); if (!r.miss && t.hp > 0 && !t.boss && rand() < 0.2) { t.st.stun = 1; push({ k: 'status', t: t.id, text: 'Stordito' }); } return true; }
      case 'druido': { if (hpr > 0.85) return false; P.st.regen = 3; push({ k: 'buff', a: 'p', text: 'Rigenerazione', abil: name }); strike(P, tg[0], 0.8); return true; }
      case 'maremoto': { const m = (n >= 3 ? 0.6 : n === 2 ? 0.75 : 1) * (1 + (P.mods.aoePct || 0) / 100); tg.forEach((t, i) => strike(P, t, m, { abil: i === 0 ? name : undefined })); return true; }
      case 'gelo': { const t = tg[0]; const r = strike(P, t, 0.8, { abil: name });
        if (!r.miss && t.hp > 0) { if (t.boss) { t.st.slow = 3; push({ k: 'status', t: t.id, text: 'Rallentato' }); } else { t.st.stun = 1; push({ k: 'status', t: t.id, text: 'Congelato' }); } } return true; }
      case 'sorgente': { if (hpr > 0.7) return false; heal(Math.round(P.maxHp * 0.10 * (1 + hp / 100)), name); strike(P, tg[0], 0.8); return true; }
      default: return false;
    }
  }
  function playerAct() {
    const tg = alive(); if (!tg.length) return;
    if (P.st.regen > 0) { heal(Math.round(P.maxHp * 0.12 * (1 + (P.mods.healPct || 0) / 100)), 'Radici Vive'); P.st.regen -= 1; }
    if (P.st.haste > 0) P.st.haste -= 1;
    if (P.shieldT > 0) { P.shieldT -= 1; if (P.shieldT === 0 && P.shield > 0) { P.shield = 0; push({ k: 'status', t: 'p', text: 'Scudo svanito' }); } }
    if (P.cd > 0) P.cd -= 1;
    if (P.cd === 0 && useAbility(tg)) { P.cd = 3; return; }
    strike(P, tg[0], 1);
  }
  function enemyAct(e) {
    if (e.st.stun) { delete e.st.stun; push({ k: 'skip', a: e.id }); return; }
    if (e.st.slow > 0) e.st.slow -= 1;
    e.acts += 1;
    if (e.boss && e.acts % 3 === 0) strike(e, P, 1.8, { abil: e.heavy, heavy: true }); else strike(e, P, 1);
  }

  push({ k: 'start' });
  let actions = 0;
  while (P.hp > 0 && alive().length && actions < maxActions) {
    const live = units.filter((u) => u.hp > 0); let best = null; let bt = Infinity;
    for (const u of live) { const t = (1000 - u.gauge) / effVel(u); if (t < bt) { bt = t; best = u; } }
    for (const u of live) u.gauge += bt * effVel(u);
    best.gauge = Math.max(0, best.gauge - 1000); actions += 1;
    if (best === P) playerAct(); else enemyAct(best);
  }
  let win;
  if (P.hp <= 0) win = false; else if (!alive().length) win = true;
  else win = P.hp / P.maxHp >= E.reduce((s, e) => s + e.hp, 0) / E.reduce((s, e) => s + e.maxHp, 0);
  push({ k: 'end', win });
  return { win, events: ev, actions, hpLeft: P.hp / P.maxHp };
}

// Stima della probabilità di vittoria (per i consigli nell'interfaccia)
export function estimateWin(state, zone, typeId, posture, n = 24) {
  const hero = playerUnit(state, posture); let w = 0;
  for (let i = 0; i < n; i++) { const enc = typeId === 'boss' ? buildBoss(zone, state.player.level) : buildEncounter(zone, typeId, state.player.level); if (simulate(hero, enc.units).win) w++; }
  return Math.round((w / n) * 100);
}
