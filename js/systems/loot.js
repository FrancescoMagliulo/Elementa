// Generazione degli oggetti e dei tiri di loot. Arma, armatura e scudo sono unici per sottoclasse (data/gear.js):
// fino al livello 30 cade solo equipaggiamento della TUA sottoclasse; dopo ne può cadere anche di altre (per l'Archivio e gli scambi di gilda).
import { SLOTS, slotsFor, RARITIES, RARITY_MAP, AFFIX_DEFS, UNIQUE_EFFECTS, EPITHETS, EPITHETS_EPIC, PCT_STAT_KEYS, statGrowth } from '../data/items.js';
import { ELEMENT_IDS } from '../data/elements.js';
import { SUBCLASSES, SUB_IDS } from '../data/classes.js';
import { weaponInfo, weaponName, weaponUsable, pickWeaponType, sigId } from '../data/weapons.js';
import { UNIQUE_SLOTS, OPEN_LEVEL, OTHER_SUB_CHANCE, SHIELD_SUBS, hasShield, tierOfLevel, gearName } from '../data/gear.js';
import { ITEM_DROP_CHANCE } from '../data/missions.js';
import { rand, randInt, randRange, chance, pick, pickWeighted, sample, uid } from '../core/rng.js';
import { round1 } from '../core/format.js';
import { SOCKETS_BY_RARITY } from '../data/mine.js';
function rarityWeights(luck) {
  const shift = Math.min(15, Math.max(0, luck / 10));
  const highTotal = RARITIES.filter((r) => r.id !== 'comune' && r.weight > 0).reduce((s, r) => s + r.weight, 0);
  return RARITIES.map((r) => {
    if (r.id === 'comune') return Math.max(1, r.weight - shift);
    if (r.weight === 0) return 0;
    return r.weight + shift * (r.weight / highTotal);
  });
}
function pickRarity(luck, minRarity) {
  const w = rarityWeights(luck);
  let idx = pickWeighted(RARITIES.map((_, i) => i), (i) => w[i]);
  const minIdx = minRarity ? RARITY_MAP[minRarity].index : 0;
  if (idx < minIdx) idx = minIdx;
  return RARITIES[idx];
}
export const affixTier = (ilvl) => 0.6 + 0.8 * Math.min(1, ilvl / 50);
export function makeAffix(key, ilvl) {
  const def = AFFIX_DEFS[key]; const a = { key, value: round1(randRange(def.lo, def.hi) * affixTier(ilvl)) };
  if (key === 'elemDmg') a.element = pick(ELEMENT_IDS);
  return a;
}
// ctx = { sub: sottoclasse del giocatore, lvl: livello del giocatore, mates: sottoclassi dei tuoi compagni }
// v0.7: dopo il livello 30 una parte dei pezzi unici (arma, armatura, scudo) cade per i tuoi COMPAGNI, che hanno un loro equipaggiamento.
export function generateItem({ ilvl, minRarity = null, luck = 0, slotId = null, rarityId = null, ctx = null, wt = null, sig = null } = {}) {
  const rarity = rarityId ? RARITY_MAP[rarityId] : pickRarity(luck, minRarity);
  const ownSub = ctx && ctx.sub;
  const mates = (ctx && ctx.mates) || [];
  const pool = slotsFor(ownSub && (hasShield(ownSub) || mates.some((m) => hasShield(m))));
  const slot = slotId ? SLOTS.find((s) => s.id === slotId) : pickWeighted(pool, (s) => s.weight);
  let sub = null; let wtype = null;
  if (ownSub && slot.id === 'arma') {
    // v0.12: le armi hanno un TIPO (famiglia dell'elemento). Firma = arma unica di una sottoclasse.
    if (sig) wtype = sigId(sig);
    else if (wt) wtype = wt;
    else {
      let base = ownSub;
      if ((ctx.lvl || 1) >= OPEN_LEVEL && mates.length && chance(OTHER_SUB_CHANCE)) base = pick(mates);
      wtype = pickWeaponType(base, rand, pick);
    }
  } else if (ownSub && UNIQUE_SLOTS.includes(slot.id)) {
    sub = ownSub;
    if ((ctx.lvl || 1) >= OPEN_LEVEL && mates.length && chance(OTHER_SUB_CHANCE)) {
      const others = mates.filter((s) => s !== ownSub && (slot.id !== 'scudo' || hasShield(s)));
      if (others.length) sub = pick(others);
    }
    if (slot.id === 'scudo' && !hasShield(sub)) { const okSubs = [ownSub, ...mates].filter((s) => hasShield(s)); sub = okSubs.length ? pick(okSubs) : pick(SHIELD_SUBS); }
  } else if (slot.id === 'scudo') sub = pick(SHIELD_SUBS);
  const tier = tierOfLevel(ilvl);
  const element = slot.id === 'reliquia' ? pick(ELEMENT_IDS) : wtype ? (chance(0.5) ? weaponInfo(wtype).element : null) : sub ? (chance(0.5) ? SUBCLASSES[sub].element : null) : chance(0.35) ? pick(ELEMENT_IDS) : null;
  const stats = {}; const eff = ilvl + rarity.lv; // la rarità non moltiplica più: dà un bonus di livello
  for (const [stat, base] of Object.entries(slot.base)) {
    const isPct = PCT_STAT_KEYS.includes(stat);
    const value = base * statGrowth(isPct, eff) * randRange(0.92, 1.08);
    stats[stat] = isPct ? round1(value) : Math.max(1, Math.round(value));
  }
  const affixes = sample(Object.keys(AFFIX_DEFS), rarity.affixes).map((key) => makeAffix(key, eff));
  if (rarity.unique) for (const u of sample(UNIQUE_EFFECTS, rarity.uniques || 1)) affixes.push({ key: u.key, value: u.value, unique: true, name: u.name, text: u.text });
  let name;
  if (wtype) name = weaponName(wtype, tier);
  else if (sub) name = gearName(sub, slot.id, tier);
  else { const baseName = pick(slot.names); const epithet = rarity.index >= 3 ? pick(EPITHETS_EPIC) : pick(EPITHETS); name = rarity.id === 'comune' ? baseName : `${baseName} ${epithet}`; }
  const it = { id: uid(), slot: slot.id, name, rarity: rarity.id, ilvl, element, stats, affixes, plus: 0, rerolls: 0, locked: false, isNew: true, v: 2, sockets: SOCKETS_BY_RARITY[rarity.id] || 0, gems: [] };
  if (sub) { it.sub = sub; it.tier = tier; }
  if (wtype) { it.wt = wtype; it.tier = tier; }
  if (rarity.id === 'ascesi') it.asc = (ctx && ctx.asc) || 1;
  return it;
}
export function rollLoot({ zone, type, mods, luck, extraRolls = 0, ctx = null }) {
  let rolls = type.rolls + mods.extraRolls + extraRolls;
  if (mods.extraRollChance && rand() * 100 < mods.extraRollChance) rolls += 1;
  const items = [];
  for (let i = 0; i < rolls; i++) {
    const guaranteed = i === 0 && type.guarantee;
    if (!guaranteed && !chance(ITEM_DROP_CHANCE)) continue;
    items.push(generateItem({ ilvl: randInt(zone.minLv, zone.maxLv), minRarity: guaranteed ? type.guarantee : null, luck, ctx }));
  }
  return items;
}
export const canEquip = (state, item) => (item.slot === 'arma' && item.wt ? weaponUsable(item.wt, state.player.subclass) : !item.sub || item.sub === state.player.subclass);
// Chi può usare un oggetto: l'eroe ('hero') e/o i compagni (per sottoclasse). I pezzi condivisi (senza sottoclasse) vanno bene per tutti.
export function canEquipOn(state, item, owner) {
  if (owner === 'hero') return canEquip(state, item);
  if (!state.team.owned.includes(owner)) return false;
  if (item.slot === 'scudo' && !SUBCLASSES[owner].shield) return false;
  if (item.slot === 'arma' && item.wt) return weaponUsable(item.wt, owner);
  return !item.sub || item.sub === owner;
}
export const eligibleOwners = (state, item) => ['hero', ...state.team.owned].filter((o) => canEquipOn(state, item, o));

// ---- Equipaggiamento Ascesi e armi firma (v0.12) ----
export const rebirthsOf = (state) => (state.rebirth && state.rebirth.count) || 0;
const lootCtxOf = (state) => ({ sub: state.player.subclass, lvl: state.player.level, mates: state.team.owned, asc: Math.max(1, rebirthsOf(state)) });
// Un pezzo Ascesi (di uno slot qualsiasi) con probabilità p: esiste solo dopo la prima Rinascita
export function rollAscesi(state, probability, ilvl, luck = 0) {
  if (rebirthsOf(state) < 1 || !chance(probability)) return null;
  return generateItem({ ilvl, rarityId: 'ascesi', luck, ctx: lootCtxOf(state) });
}
// Un'arma firma (Mitica) con probabilità p: quasi sempre della tua sottoclasse, a volte di un compagno
export function rollSignature(state, probability, ilvl) {
  if (!chance(probability)) return null;
  const owners = [state.player.subclass, ...state.team.owned]; const owner = chance(0.75) ? owners[0] : pick(owners);
  return generateItem({ ilvl, slotId: 'arma', rarityId: 'mitico', ctx: { ...lootCtxOf(state), sub: owner }, sig: owner });
}
