// Nemici delle zone, boss con meccaniche, difficoltà degli scontri e parametri di bilanciamento.
// Le immagini sono in assets/enemies/z<zona>_<chiave>.webp (chiave 1, 2, 3 = nemici comuni, b = boss).
// Meccaniche dei boss (campo "mech"):
//   charge  { every, mult, name }  ogni "every" azioni il boss carica un colpo (annunciato un turno prima) che fa mult × danno
//   summon  { at:[% vita], count, mob }  evoca servitori quando scende sotto quelle soglie
//   shield  { at:[% vita], pct }   si copre con uno scudo pari a pct della vita massima
//   enrage  { after }              dopo "after" azioni va in furia (+35% attacco, +10% velocità)
//   regen   % della vita recuperata a ogni azione
//   weak    elemento che gli fa +25% di danno (oltre al vantaggio elementale)
export const ENEMY_ROLES = {
  brute: { hp: 1.25, atk: 0.95, def: 1.15, vel: 0.85, sch: 0 },
  hunter: { hp: 0.8, atk: 1.1, def: 0.8, vel: 1.2, sch: 4 },
  std: { hp: 1, atk: 1, def: 1, vel: 1, sch: 2 },
  boss: { hp: 4.5, atk: 1.2, def: 1.3, vel: 0.95, sch: 3 },
};
const m = (key, name, element, role) => ({ key, name, element, role });
export const ZONE_ENEMIES = {
  1: { mobs: [m('1', 'Spettro di Cenere', 'aria', 'hunter'), m('2', 'Lupo Carbonizzato', 'terra', 'hunter'), m('3', 'Guardia Spezzata', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Custode Spezzato', element: 'terra', role: 'boss', mech: { charge: { every: 5, mult: 1.9, name: 'Schianto di Brace' }, weak: 'acqua' } } },
  2: { mobs: [m('1', 'Fuoco Fatuo', 'aria', 'hunter'), m('2', 'Strisciante del Fango', 'acqua', 'brute'), m('3', 'Cacciatore delle Nebbie', 'terra', 'std')],
       boss: { key: 'b', name: 'La Madre delle Nebbie', element: 'acqua', role: 'boss', mech: { charge: { every: 5, mult: 2.0, name: 'Abbraccio di Nebbia' }, summon: { at: [0.6], count: 1, mob: '1' }, weak: 'aria' } } },
  3: { mobs: [m('1', 'Scheletro Cultista', 'terra', 'std'), m('2', 'Sacerdote Oscuro', 'acqua', 'hunter'), m('3', 'Guardiano di Ossa', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Sommo Sacerdote', element: 'aria', role: 'boss', mech: { charge: { every: 4, mult: 2.1, name: 'Eclissi Nera' }, summon: { at: [0.7, 0.35], count: 1, mob: '1' }, enrage: { after: 12 }, weak: 'terra' } } },
  4: { mobs: [m('1', 'Arpia del Tuono', 'aria', 'hunter'), m('2', 'Elementale di Fulmine', 'aria', 'std'), m('3', 'Gigante di Roccia', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Titano del Tuono', element: 'aria', role: 'boss', mech: { charge: { every: 4, mult: 2.2, name: 'Pugno del Fulmine' }, enrage: { after: 11 }, shield: { at: [0.4], pct: 0.1 }, weak: 'terra' } } },
  5: { mobs: [m('1', 'Anguilla Abissale', 'acqua', 'hunter'), m('2', 'Granchio Corazzato', 'terra', 'brute'), m('3', 'Sentinella Annegata', 'acqua', 'std')],
       boss: { key: 'b', name: 'Il Sovrano Sommerso', element: 'acqua', role: 'boss', mech: { charge: { every: 4, mult: 2.2, name: 'Maremoto del Re' }, summon: { at: [0.66, 0.33], count: 1, mob: '1' }, enrage: { after: 12 }, weak: 'aria' } } },
  6: { mobs: [m('1', 'Scorpione d’Ossa', 'terra', 'hunter'), m('2', 'Mummia Guerriera', 'terra', 'std'), m('3', 'Spirito della Tempesta di Sabbia', 'aria', 'hunter')],
       boss: { key: 'b', name: 'Il Faraone Spezzato', element: 'terra', role: 'boss', mech: { charge: { every: 4, mult: 2.3, name: 'Maledizione del Faraone' }, summon: { at: [0.7, 0.4], count: 1, mob: '2' }, regen: 0.015, weak: 'acqua' } } },
  7: { mobs: [m('1', 'Cervo di Cristallo', 'acqua', 'hunter'), m('2', 'Ragno Prismatico', 'aria', 'hunter'), m('3', 'Golem di Schegge', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Guardiano Prismatico', element: 'aria', role: 'boss', mech: { charge: { every: 4, mult: 2.3, name: 'Raggio Prismatico' }, shield: { at: [0.7, 0.35], pct: 0.1 }, enrage: { after: 12 }, weak: 'terra' } } },
  8: { mobs: [m('1', 'Segugio di Lava', 'terra', 'hunter'), m('2', 'Diavoletto della Fucina', 'aria', 'hunter'), m('3', 'Golem di Ferro Fuso', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Signore della Fucina', element: 'terra', role: 'boss', mech: { charge: { every: 3, mult: 2.4, name: 'Martellata Incandescente' }, summon: { at: [0.5], count: 2, mob: '2' }, enrage: { after: 10 }, weak: 'acqua' } } },
  9: { mobs: [m('1', 'Soldato Caduto', 'aria', 'std'), m('2', 'Gargoyle della Tempesta', 'terra', 'brute'), m('3', 'Spettro dell’Aureola', 'acqua', 'hunter')],
       boss: { key: 'b', name: 'L’Arcangelo Caduto', element: 'aria', role: 'boss', mech: { charge: { every: 4, mult: 2.4, name: 'Giudizio Oscuro' }, summon: { at: [0.66, 0.33], count: 1, mob: '1' }, shield: { at: [0.5], pct: 0.12 }, enrage: { after: 11 }, weak: 'terra' } } },
  10: { mobs: [m('1', 'Cacciatore del Vuoto', 'acqua', 'hunter'), m('2', 'Cavaliere dell’Eclissi', 'terra', 'std'), m('3', 'Divoratore di Stelle', 'aria', 'brute')],
       boss: { key: 'b', name: 'L’Imperatore dell’Eclissi', element: 'acqua', role: 'boss', mech: { charge: { every: 3, mult: 2.6, name: 'Eclissi Totale' }, summon: { at: [0.75, 0.5, 0.25], count: 1, mob: '1' }, regen: 0.015, enrage: { after: 10 }, weak: 'aria' } } },
  11: { mobs: [m('1', 'Cucciolo di Drago', 'aria', 'hunter'), m('2', 'Cavaliere del Sangue di Drago', 'terra', 'std'), m('3', 'Golem di Scaglie', 'terra', 'brute')],
       boss: { key: 'b', name: 'Il Drago Ancestrale', element: 'aria', role: 'boss', mech: { charge: { every: 3, mult: 2.6, name: 'Soffio del Drago' }, summon: { at: [0.7, 0.4], count: 1, mob: '1' }, shield: { at: [0.5], pct: 0.1 }, enrage: { after: 10 }, weak: 'terra' } } },
  12: { mobs: [m('1', 'Eco Prismatico', 'aria', 'hunter'), m('2', 'Sentinella dell’Infinito', 'terra', 'brute'), m('3', 'Tessitore di Aurore', 'acqua', 'std')],
       boss: { key: 'b', name: 'L’Entità dell’Infinito', element: 'acqua', role: 'boss', mech: { charge: { every: 3, mult: 2.7, name: 'Orbita dell’Infinito' }, summon: { at: [0.75, 0.5, 0.25], count: 1, mob: '1' }, shield: { at: [0.66, 0.33], pct: 0.1 }, regen: 0.015, enrage: { after: 9 }, weak: 'aria' } } },
};
export const enemyImage = (zoneId, key) => `assets/enemies/z${zoneId}_${key}.webp`;
export const ENCOUNTERS = {
  rapida: { mobs: 1, elites: 0, lvOff: -1, power: 1.0 },
  normale: { mobs: 2, elites: 0, lvOff: 0, power: 1.12 },
  lunga: { mobs: 2, elites: 1, lvOff: 0, power: 1.0 },
  spedizione: { mobs: 2, elites: 1, lvOff: 2, power: 0.95 },
  caccia: { mobs: 1, elites: 2, lvOff: 0, power: 1.0 },
  assedio: { mobs: 2, elites: 2, lvOff: 2, power: 0.95 },
};
export const BALANCE = {
  hpBase: 40, hpLvl: 18, atkBase: 5, atkLvl: 2.1, defBase: 2, defLvl: 1.2, grow: 0.01,
  zoneMul: [1, 1.05, 1.15, 1.6, 2.2, 2.18, 2.2, 2.25, 2.35, 2.48, 2.72, 3.32], eliteHp: 1.4, eliteAtk: 1.2, bossLvOff: 2, bossPower: 1.3, bossZoneScale: [1.5, 1.05, 0.773, 0.887, 0.674, 0.688, 0.757, 0.619, 0.563, 0.501, 0.548, 0.434],
  challengeStep: 0.07, maxChallenge: 30, recMul: 1.0, summonPower: 0.55, maxSummons: 3, enrageAtk: 1.35, enrageVel: 1.1, weakBonus: 1.25, guardCharged: 0.7,
  lossRewardPct: 0.4, bossCooldownMin: 30, bossLossCooldownMin: 10, bossXpMul: 40, bossGoldMul: 40, bossMats: 25,
};
const ELN = { aria: 'Aria', terra: 'Terra', acqua: 'Acqua' };
// Descrizione delle meccaniche per l'interfaccia
export function mechLines(boss) {
  const x = boss.mech || {}; const out = [];
  if (x.charge) out.push(`Ogni ${x.charge.every} azioni carica «${x.charge.name}» (annunciato un turno prima): ×${String(x.charge.mult).replace('.', ',')} di danno. La postura difensiva lo riduce del 30%.`);
  if (x.summon) out.push(`Evoca ${x.summon.count > 1 ? `${x.summon.count} servitori` : 'un servitore'} quando scende sotto ${x.summon.at.map((v) => `${Math.round(v * 100)}%`).join(', ')} di vita.`);
  if (x.shield) out.push(`Si copre con uno scudo (${Math.round(x.shield.pct * 100)}% della vita) sotto ${x.shield.at.map((v) => `${Math.round(v * 100)}%`).join(', ')}.`);
  if (x.enrage) out.push(`Dopo ${x.enrage.after} azioni va in furia: +35% attacco.`);
  if (x.regen) out.push(`Si rigenera del ${String(x.regen * 100).replace('.', ',')}% della vita a ogni azione.`);
  if (x.weak) out.push(`Debole contro ${ELN[x.weak]}: +25% di danno da quell’elemento.`);
  return out;
}

// Livelli di sfida dei boss (v0.8): ogni vittoria sblocca il successivo. Più vita e attacco, attacchi caricati più frequenti, furia più precoce,
// dal livello 3 uno scudo a metà vita e dal 6 un servitore in più.
export const challengeMul = (n) => 1 + BALANCE.challengeStep * (Math.max(1, n) - 1);
export function bossDef(zoneId, n = 1) {
  const base = ZONE_ENEMIES[zoneId].boss; const k = Math.max(1, n) - 1; if (!k) return base;
  const mech = JSON.parse(JSON.stringify(base.mech || {}));
  if (mech.charge) mech.charge.every = Math.max(2, mech.charge.every - Math.floor(k / 5));
  if (mech.enrage) mech.enrage.after = Math.max(5, mech.enrage.after - Math.floor(k / 2)); else if (n >= 5) mech.enrage = { after: 12 };
  if (n >= 3 && !mech.shield) mech.shield = { at: [0.5], pct: 0.08 };
  if (mech.summon && n >= 6) mech.summon.count += 1;
  return { ...base, mech };
}
