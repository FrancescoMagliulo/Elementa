// Scontri PvM automatici a turni. Il risultato è calcolato tutto qui (in futuro: sul server) e produce un
// elenco di eventi che l'interfaccia riproduce come "replay" (ui/battle.js).
// Formule: danno = ATK × moltiplicatore × (1 − DEF/(DEF+100+10·livello attaccante)) × elemento × varianza × critico.
// Il giocatore usa le abilità della sua sottoclasse (livello 1, 15 e 30). Se cade, i compagni attivi subentrano uno alla volta.
import { ELEMENTS } from '../data/elements.js';
import { abilitiesFor } from '../data/classes.js';
import { shieldTrait, heroTier } from '../data/gear.js';
import { itemWeaponTrait, weaponInfo, NATIVE_TYPE, WEAPON_TYPES } from '../data/weapons.js';
import { ZONE_ENEMIES, ENEMY_ROLES, ENCOUNTERS, BALANCE, enemyImage, challengeMul, bossDef } from '../data/enemies.js';
import { RISK } from '../data/missions.js';
import { ringMul } from './prestige.js';
let RING = 1; // difficoltà del giro di Rinascita corrente (impostata da playerUnit a ogni scontro)
import { itemImage, mountImage } from '../data/art.js';
import { lookOf, auraColor } from '../data/appearance.js';
import { computeStats } from './stats.js';
import { activeCompanions } from './companions.js';
import { mountOf, mountFx, isEgg } from './mounts.js';
import { rand, randRange, pick } from '../core/rng.js';
export const POSTURES = {
  off: { name: 'Offensiva', dmg: 1.15, def: 0.9, desc: '+15% al danno che infliggi, -10% alla Difesa.' },
  bil: { name: 'Bilanciata', dmg: 1, def: 1, desc: 'Nessun bonus e nessun malus.' },
  dif: { name: 'Difensiva', dmg: 0.9, def: 1.15, desc: '-10% al danno che infliggi, +15% alla Difesa.' },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Nell'ultima zona i nemici seguono il livello dell'eroe anche oltre il 100 (dopo le Rinascite)
export const zoneHi = (zone, lvl) => (zone.id >= 12 ? Math.max(zone.maxLv, lvl) : zone.maxLv);
const elementMul = (att, def) => (ELEMENTS[att].beats === def ? 1.25 : ELEMENTS[def].beats === att ? 0.8 : 1);

export function playerUnit(state, posture = 'bil') {
  RING = ringMul(state);
  const { stats, mods } = computeStats(state); const p = state.player; const po = POSTURES[posture] || POSTURES.bil;
  const w = state.equipped.arma; const sh = state.equipped.scudo;
  const wtr = itemWeaponTrait(w, p.subclass); const wt = wtr ? wtr.combat : {};
  const sht = sh && sh.sub === p.subclass && shieldTrait(p.subclass) ? shieldTrait(p.subclass).combat : {};
  return { id: 'p', side: 'p', name: p.name, element: p.element, lvl: p.level, sub: p.subclass, abils: abilitiesFor(p.subclass, p.level),
    maxHp: Math.round(stats.VIT), atk: stats.ATK, def: stats.DEF * po.def, vel: stats.VEL, crt: stats.CRT, crd: stats.CRD, sch: stats.SCH, fort: stats.FOR, dmgMul: po.dmg, mods, wt, sht, posture, mfx: mountFx(state) };
}
export function enemyUnit(def, lvl, power, kind, idx, zoneId) {
  const r = ENEMY_ROLES[def.role]; const B = BALANCE; const elite = kind === 'elite'; const g = (1 + lvl * B.grow) * (B.zoneMul[zoneId - 1] || 1);
  const hp = Math.round((B.hpBase + B.hpLvl * lvl * g) * r.hp * power * (elite ? B.eliteHp : 1) * RING);
  return { id: `e${idx}`, side: 'e', name: def.name, element: def.element, lvl, kind, boss: kind === 'boss', mech: def.mech || null, role: def.role,
    maxHp: hp, atk: (B.atkBase + B.atkLvl * lvl * g) * r.atk * power * (elite ? B.eliteAtk : 1) * RING, def: (B.defBase + B.defLvl * lvl * g) * r.def,
    vel: 100 * r.vel, crt: 5, crd: 150, sch: 3 + r.sch, fort: 0, mods: null, img: enemyImage(zoneId, def.key), bk: `${zoneId}_${def.key}` };
}
export function buildEncounter(zone, typeId, playerLevel, risk = false, opts = {}) {
  const base = risk ? { ...ENCOUNTERS[typeId], lvOff: ENCOUNTERS[typeId].lvOff + RISK.lvOff, power: ENCOUNTERS[typeId].power * RISK.power } : ENCOUNTERS[typeId];
  const enc = opts.powerMul ? { ...base, power: base.power * opts.powerMul } : base;
  const lvl = Math.max(1, opts.level != null ? opts.level : clamp(playerLevel, zone.minLv, zoneHi(zone, playerLevel)) + enc.lvOff);
  const mobs = ZONE_ENEMIES[zone.id].mobs; const list = [];
  for (let i = 0; i < enc.mobs; i++) list.push({ def: pick(mobs), kind: 'mob' });
  for (let i = 0; i < enc.elites; i++) list.splice(1, 0, { def: pick(mobs), kind: 'elite' });
  return { level: lvl, units: list.map((x, i) => enemyUnit(x.def, lvl, enc.power, x.kind, i, zone.id)) };
}
export function buildBoss(zone, playerLevel, challenge = 1) {
  const lvl = clamp(playerLevel, zone.minLv, zoneHi(zone, playerLevel)) + BALANCE.bossLvOff;
  const data = ZONE_ENEMIES[zone.id]; const boss = bossDef(zone.id, challenge); const sm = boss.mech && boss.mech.summon;
  const mobDef = sm ? data.mobs.find((x) => x.key === sm.mob) || data.mobs[0] : null;
  return { level: lvl, units: [enemyUnit(boss, lvl, BALANCE.bossPower * (BALANCE.bossZoneScale[zone.id - 1] || 1) * challengeMul(challenge), 'boss', 0, zone.id)],
    summon: mobDef ? (n) => enemyUnit(mobDef, lvl, BALANCE.summonPower * challengeMul(challenge), 'mob', 10 + n, zone.id) : null };
}
export const unitMeta = (u) => ({ id: u.id, name: u.name, element: u.element, img: u.img || null, maxHp: u.maxHp, lvl: u.lvl, kind: u.kind || 'hero', bk: u.bk || null });
export function heroMeta(state, hero) {
  const p = state.player; const w = state.equipped.arma; const sh = state.equipped.scudo; const m = mountOf(state);
  return { id: 'p', name: p.name, element: p.element, look: lookOf(p).id, aura: auraColor(p), maxHp: hero.maxHp, lvl: p.level, sub: p.subclass, tier: heroTier(state),
    weapon: w ? { img: itemImage(w), rarity: w.rarity, kind: weaponKind(w, p.subclass), sig: !!(w.wt && weaponInfo(w.wt).sig) } : null,
    shield: sh ? { img: itemImage(sh) } : null, mount: m && !isEgg(m) ? { img: mountImage(state.mounts.active, m.stage), name: state.mounts.active } : null };
}
const weaponKind = (item, sub) => (item && item.wt ? weaponInfo(item.wt).kind : (WEAPON_TYPES[NATIVE_TYPE[sub]] || {}).kind || 'slash');
export const companionMeta = (u) => ({ id: u.id, name: u.name, element: u.element, look: u.look, maxHp: u.maxHp, lvl: u.lvl, sub: u.sub, companion: true,
  weapon: u.weaponItem ? { img: itemImage(u.weaponItem), rarity: u.weaponItem.rarity, kind: weaponKind(u.weaponItem, u.sub), sig: !!(u.weaponItem.wt && weaponInfo(u.weaponItem.wt).sig) } : { kind: weaponKind(null, u.sub) } });

export function simulate(player, enemies, { log = false, maxActions = 300, companions = [], summon = null, heroHp = 1, compHp = null } = {}) {
  const mk = (u) => ({ ...u, hp: u.maxHp, shield: 0, shieldT: 0, gauge: 0, cd: {}, st: {}, acts: 0, wt: u.wt || {}, sht: u.sht || {} });
  const P = mk(player); const Q = companions.map(mk); const allC = [...Q]; let H = P; let companionUsed = false;
  if (heroHp < 1) P.hp = Math.max(1, Math.round(P.maxHp * heroHp));
  if (compHp) Q.forEach((c, i) => { if (compHp[i] != null && compHp[i] < 1) c.hp = Math.max(1, Math.round(c.maxHp * compHp[i])); });
  const E = enemies.map((e) => ({ ...e, hp: e.maxHp, shield: 0, gauge: 0, st: {}, acts: 0 }));
  const units = [P, ...E]; const ev = []; let summonN = 0;
  const snap = () => { const hp = {}; const sh = {}; for (const u of units) { hp[u.id] = u.hp; sh[u.id] = Math.round(u.shield || 0); } return { hp, sh, cur: H.id }; };
  const push = (o) => { if (log) ev.push({ ...o, ...snap() }); };
  const effVel = (u) => u.vel * (u.st.haste > 0 ? 1.2 : 1) * (u.st.slow > 0 ? 0.7 : 1);
  const effCrt = (u) => u.crt + (u.st.haste > 0 ? 6 : 0);
  const alive = () => E.filter((e) => e.hp > 0);
  const healPct = (u) => 1 + ((u.mods && u.mods.healPct) || 0) / 100;
  function heal(u, amt, label) { const before = u.hp; u.hp = Math.min(u.maxHp, u.hp + amt); if (u.hp > before) push({ k: 'heal', a: u.id, amt: u.hp - before, abil: label }); }
  function strike(a, d, mult, o = {}) {
    if (rand() * 100 < d.sch) { push({ k: 'miss', a: a.id, t: d.id }); return { miss: true, dmg: 0 }; }
    const defv = d.def * (1 - (o.pierce || 0));
    let dm = a.atk * mult * (1 - defv / (defv + 100 + 10 * a.lvl)) * elementMul(a.element, d.element) * (a.dmgMul || 1) * randRange(0.9, 1.1);
    if (a.mods) dm *= 1 + (a.mods.elemDmg[a.element] || 0) / 100;
    if (d.mods && d.mods.dmgRed) dm *= 1 - d.mods.dmgRed / 100;
    if (d.mech && d.mech.weak && a.element === d.mech.weak) dm *= BALANCE.weakBonus;
    if (o.charged && d.posture === 'dif') dm *= BALANCE.guardCharged;
    const crit = !!o.sureCrit || rand() * 100 < effCrt(a); if (crit) dm *= a.crd / 100;
    const lucky = a.fort > 0 && rand() * 100 < Math.min(15, a.fort / 10); if (lucky) dm *= 1.25;
    let blocked = false; if (d.sht && d.sht.block && rand() < d.sht.block) { dm *= 0.5; blocked = true; }
    const dmg = Math.max(1, Math.round(dm));
    let absorbed = 0; if (d.shield > 0) { absorbed = Math.min(d.shield, dmg); d.shield -= absorbed; }
    d.hp = Math.max(0, d.hp - (dmg - absorbed));
    push({ k: 'hit', a: a.id, t: d.id, d: dmg, crit, lucky, em: elementMul(a.element, d.element), abs: absorbed > 0, blocked, kill: d.hp <= 0, basic: !!o.basic, heavy: !!o.heavy, combo: !!o.combo,
      weak: !!(d.mech && d.mech.weak && a.element === d.mech.weak) });
    if (d.boss && d.hp <= 0) { for (const x of E) if (x !== d && x.hp > 0) x.hp = 0; push({ k: 'phase', text: 'I servitori svaniscono' }); }
    else if (d.mech) checkPhases(d);
    if (a.mods && a.mods.slowChance && d.hp > 0 && rand() * 100 < a.mods.slowChance) { d.st.slow = 2; push({ k: 'status', t: d.id, text: 'Rallentato' }); }
    if (d.sht && d.hp > 0) {
      if (d.sht.chill && a.side === 'e' && rand() < d.sht.chill) { a.st.slow = 2; push({ k: 'status', t: a.id, text: 'Rallentato dalla brina' }); }
      if (d.sht.thorn) heal(d, d.maxHp * d.sht.thorn * healPct(d), 'Corteccia');
    }
    return { dmg, crit };
  }
  function doSummon(b, sm) {
    if (!summon) return; const made = [];
    for (let i = 0; i < sm.count; i++) {
      if (E.filter((x) => x.hp > 0 && !x.boss).length >= BALANCE.maxSummons) break;
      const u = summon(summonN++); const un = { ...u, hp: u.maxHp, shield: 0, gauge: 400, st: {}, acts: 0 };
      E.push(un); units.push(un); made.push(un);
    }
    if (made.length) push({ k: 'summon', by: b.id, text: `${b.name} evoca ${made.length > 1 ? 'dei servitori' : 'un servitore'}!`, units: made.map((u) => ({ id: u.id, name: u.name, element: u.element, img: u.img, maxHp: u.maxHp, lvl: u.lvl, kind: 'mob', bk: u.bk })) });
  }
  function checkPhases(b) {
    const m = b.mech; const r = b.hp / b.maxHp; b.done = b.done || {};
    if (m.summon) for (const t of m.summon.at) if (!b.done[`m${t}`] && r <= t) { b.done[`m${t}`] = 1; doSummon(b, m.summon); }
    if (m.shield) for (const t of m.shield.at) if (!b.done[`s${t}`] && r <= t) { b.done[`s${t}`] = 1; b.shield = (b.shield || 0) + b.maxHp * m.shield.pct; push({ k: 'shield', a: b.id, amt: Math.round(b.shield) }); push({ k: 'phase', text: `${b.name} si copre con uno scudo!` }); }
  }
  function ctrl(ab, t) {
    if (ab.stun && !t.boss && rand() < ab.stun) { t.st.stun = 1; push({ k: 'status', t: t.id, text: 'Stordito' }); }
    else if (ab.stun && t.boss && ab.bossSlow && rand() < ab.stun) { t.st.slow = 2; push({ k: 'status', t: t.id, text: 'Rallentato' }); }
    if (ab.slow) { t.st.slow = ab.slow; push({ k: 'status', t: t.id, text: 'Rallentato' }); }
    if (ab.freeze) { if (t.boss) { t.st.slow = 3; push({ k: 'status', t: t.id, text: 'Rallentato' }); } else { t.st.stun = 1; push({ k: 'status', t: t.id, text: 'Congelato' }); } }
  }
  function runAbility(h, ab, tg) {
    const targets = ab.hits === 'all' ? tg : tg.slice(0, ab.hits || 1);
    let m = ab.byCount ? ab.byCount[Math.min(targets.length, 3) - 1] : ab.mult;
    const aoe = ab.hits === 'all' || targets.length > 1; if (m && aoe && h.mods) m *= 1 + (h.mods.aoePct || 0) / 100;
    push({ k: 'cast', a: h.id, abil: ab.name, fx: ab.fx, tg: targets.map((t) => t.id), ult: ab === h.abils[h.abils.length - 1] && h.abils.length >= 3 });
    if (ab.haste) { h.st.haste = ab.haste + (h.wt.hasteBonus || 0); push({ k: 'buff', a: h.id, text: 'Velocità e Critico' }); }
    if (ab.shield) { h.shield = Math.round(h.maxHp * ab.shield); h.shieldT = ab.shieldT || 3; push({ k: 'shield', a: h.id, amt: h.shield }); }
    if (ab.regen) { h.st.regen = ab.regen; push({ k: 'buff', a: h.id, text: 'Rigenerazione' }); }
    if (ab.heal) heal(h, h.maxHp * ab.heal * healPct(h), ab.name);
    if (m) for (const t of targets) {
      if (t.hp <= 0) continue;
      for (let i = 0; i < (ab.repeat || 1) && t.hp > 0; i++) {
        const r = strike(h, t, m, { pierce: ab.pierce, sureCrit: ab.sureCrit, combo: i > 0 });
        if (!r.miss && t.hp > 0) ctrl(ab, t);
      }
      if (ab.execute && t.hp > 0 && t.hp / t.maxHp < 0.3) strike(h, t, m, { pierce: ab.pierce, combo: true });
    }
  }
  function heroAct(h) {
    const tg = alive(); if (!tg.length) return;
    if (h.mfx && h.mfx.regen && h.hp > 0 && h.hp < h.maxHp) heal(h, h.maxHp * h.mfx.regen * healPct(h), h.mfx.name);
    if (h.st.regen > 0) { heal(h, h.maxHp * 0.12 * healPct(h), 'Rigenerazione'); h.st.regen -= 1; }
    if (h.st.haste > 0) h.st.haste -= 1;
    if (h.st.slow > 0) h.st.slow -= 1;
    if (h.shieldT > 0) { h.shieldT -= 1; if (h.shieldT === 0 && h.shield > 0) { h.shield = 0; push({ k: 'status', t: h.id, text: 'Scudo svanito' }); } }
    for (const ab of h.abils) if ((h.cd[ab.name] || 0) > 0) h.cd[ab.name] -= 1;
    const ab = [...h.abils].reverse().find((a) => !(h.cd[a.name] > 0) && (!a.cond || h.hp / h.maxHp <= a.cond.hpBelow));
    if (ab) { h.cd[ab.name] = ab.cd; runAbility(h, ab, tg); return; }
    const t = tg[0]; const first = !h.opened;
    const r = strike(h, t, 1, { pierce: h.wt.pierce || 0, basic: true, sureCrit: !!(first && h.wt.opener) });
    if (!r.miss) h.opened = true; // se il primo colpo viene schivato, l'Affondo resta pronto per il successivo
    if (!r.miss && t.hp > 0) {
      if (h.wt.stun && !t.boss && rand() < h.wt.stun) { t.st.stun = 1; push({ k: 'status', t: t.id, text: 'Stordito' }); }
    }
    if (!r.miss && h.wt.leech) heal(h, h.maxHp * h.wt.leech * healPct(h), 'Rigogliosa');
    if (h.wt.quick && rand() < h.wt.quick) { const t2 = alive()[0]; if (t2) strike(h, t2, 0.5, { basic: true, combo: true }); }
    if (h.wt.cleave && rand() < h.wt.cleave) { const o = alive().filter((x) => x !== t); if (o.length) strike(h, o[0], 0.6, { basic: true, combo: true }); }
  }
  function enemyAct(e) {
    if (e.st.stun) { delete e.st.stun; push({ k: 'skip', a: e.id }); return; }
    if (e.st.slow > 0) e.st.slow -= 1;
    e.acts += 1;
    const x = e.mech;
    if (x) {
      if (x.enrage && !e.enraged && e.acts > x.enrage.after) { e.enraged = true; e.atk *= BALANCE.enrageAtk; e.vel *= BALANCE.enrageVel; push({ k: 'phase', text: `${e.name} va in furia!`, fx: 'enrage', a: e.id }); }
      if (x.regen && e.hp < e.maxHp) { const before = e.hp; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * x.regen); push({ k: 'heal', a: e.id, amt: Math.round(e.hp - before) }); }
      const ch = x.charge;
      if (ch) {
        const r = e.acts % ch.every;
        if (r === ch.every - 2) { e.charging = true; push({ k: 'telegraph', a: e.id, text: ch.name }); return; }
        if (r === ch.every - 1 && e.charging) { e.charging = false; push({ k: 'cast', a: e.id, abil: ch.name, fx: 'heavy', tg: [H.id] }); strike(e, H, ch.mult, { heavy: true, charged: true }); return; }
      }
    }
    strike(e, H, 1);
  }
  push({ k: 'start' });
  if (P.mfx) { // abilità della cavalcatura: scudo e picchiata a inizio scontro
    const x = P.mfx; if (x.gauge) P.gauge = x.gauge; if (x.crt) P.crt += x.crt;
    if (x.shield) { P.shield = Math.round(P.maxHp * x.shield); P.shieldT = x.shieldT || 3; push({ k: 'cast', a: P.id, abil: x.name, fx: 'wall', tg: [P.id] }); push({ k: 'shield', a: P.id, amt: P.shield }); }
    if (x.open) {
      const t0 = alive(); const targets = x.openAll ? t0 : t0.slice(0, 1);
      if (targets.length) { push({ k: 'cast', a: P.id, abil: x.name, fx: 'dash', tg: targets.map((t) => t.id) }); for (const t of targets) if (t.hp > 0) strike(P, t, x.open * (x.openAll ? 0.9 : 1), { combo: true }); }
    }
  }
  let actions = 0;
  while (H.hp > 0 && alive().length && actions < maxActions) {
    const live = units.filter((u) => u.hp > 0); let best = null; let bt = Infinity;
    for (const u of live) { const t = (1000 - u.gauge) / effVel(u); if (t < bt) { bt = t; best = u; } }
    for (const u of live) u.gauge += bt * effVel(u);
    best.gauge = Math.max(0, best.gauge - 1000); actions += 1;
    if (best.side === 'p') heroAct(best); else enemyAct(best);
    if (H.hp <= 0 && Q.length && alive().length) {   // il compagno subentra e continua lo scontro
      const prev = H; const C = Q.shift(); C.gauge = 300; H = C; units.push(C); companionUsed = true;
      push({ k: 'swap', from: prev.id, to: C.id });
    }
  }
  let win;
  if (H.hp <= 0) win = false; else if (!alive().length) win = true;
  else win = H.hp / H.maxHp >= E.reduce((s, e) => s + e.hp, 0) / E.reduce((s, e) => s + e.maxHp, 0);
  push({ k: 'end', win });
  return { win, events: ev, actions, hpLeft: H.hp / H.maxHp, companionUsed, heroFrac: P.hp / P.maxHp, heroFell: P.hp <= 0, compFrac: allC.map((c) => Math.max(0, c.hp / c.maxHp)) };
}
export function estimateWin(state, zone, typeId, posture, n = 20, risk = false, challenge = 1) {
  const hero = playerUnit(state, posture); const comps = activeCompanions(state, typeId); let w = 0;
  for (let i = 0; i < n; i++) { const enc = typeId === 'boss' ? buildBoss(zone, state.player.level, challenge) : buildEncounter(zone, typeId, state.player.level, risk); if (simulate(hero, enc.units, { companions: comps, summon: enc.summon }).win) w++; }
  return Math.round((w / n) * 100);
}
