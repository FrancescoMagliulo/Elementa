// Generazione degli oggetti e dei tiri di loot
import {
  SLOTS, RARITIES, RARITY_MAP, AFFIX_DEFS, UNIQUE_EFFECTS, EPITHETS, EPITHETS_EPIC,
  PCT_STAT_KEYS,
} from '../data/items.js';
import { ELEMENT_IDS } from '../data/elements.js';
import { ITEM_DROP_CHANCE } from '../data/missions.js';
import { rand, randInt, randRange, chance, pick, pickWeighted, sample, uid } from '../core/rng.js';
import { round1 } from '../core/format.js';

// La Fortuna sposta probabilità dalle rarità basse a quelle alte (10 FOR = 1%, max 15%)
function rarityWeights(luck) {
  const shift = Math.min(15, Math.max(0, luck / 10));
  const high = RARITIES.filter((r) => r.id !== 'comune' && r.weight > 0);
  const highTotal = high.reduce((s, r) => s + r.weight, 0);
  return RARITIES.map((r) => {
    if (r.id === 'comune') return Math.max(1, r.weight - shift);
    if (r.weight === 0) return 0;
    return r.weight + shift * (r.weight / highTotal);
  });
}

function pickRarity(luck, minRarity) {
  const weights = rarityWeights(luck);
  const idxs = RARITIES.map((_, i) => i);
  let idx = pickWeighted(idxs, (i) => weights[i]);
  const minIdx = minRarity ? RARITY_MAP[minRarity].index : 0;
  if (idx < minIdx) idx = minIdx;
  return RARITIES[idx];
}

export function generateItem({ ilvl, minRarity = null, luck = 0, slotId = null, rarityId = null } = {}) {
  const rarity = rarityId ? RARITY_MAP[rarityId] : pickRarity(luck, minRarity);
  const slot = slotId
    ? SLOTS.find((s) => s.id === slotId)
    : pickWeighted(SLOTS, (s) => s.weight);

  // Elemento: sempre sulla Reliquia, 35% sugli altri pezzi
  const element = slot.id === 'reliquia' || chance(0.35) ? pick(ELEMENT_IDS) : null;

  // Statistiche base
  const stats = {};
  for (const [stat, base] of Object.entries(slot.base)) {
    const isPct = PCT_STAT_KEYS.includes(stat);
    const growth = isPct ? 1 + 0.04 * (ilvl - 1) : 1 + 0.12 * (ilvl - 1);
    const value = base * growth * rarity.mult * randRange(0.92, 1.08);
    stats[stat] = isPct ? round1(value) : Math.max(1, Math.round(value));
  }

  // Affissi
  const tier = 0.6 + 0.8 * Math.min(1, ilvl / 50);
  const keys = sample(Object.keys(AFFIX_DEFS), rarity.affixes);
  const affixes = keys.map((key) => {
    const def = AFFIX_DEFS[key];
    const a = { key, value: round1(randRange(def.lo, def.hi) * tier) };
    if (key === 'elemDmg') a.element = pick(ELEMENT_IDS);
    return a;
  });
  if (rarity.unique) {
    const u = pick(UNIQUE_EFFECTS);
    affixes.push({ key: u.key, value: u.value, unique: true, name: u.name, text: u.text });
  }

  const baseName = pick(slot.names);
  const epithet = rarity.index >= 3 ? pick(EPITHETS_EPIC) : pick(EPITHETS);

  return {
    id: uid(),
    slot: slot.id,
    name: rarity.id === 'comune' ? baseName : `${baseName} ${epithet}`,
    rarity: rarity.id,
    ilvl,
    element,
    stats,
    affixes,
    locked: false,
    isNew: true,
  };
}

// Numero di tiri e oggetti ottenuti in un singolo ciclo di missione
export function rollLoot({ zone, type, mods, luck, extraRolls = 0 }) {
  let rolls = type.rolls + mods.extraRolls + extraRolls;
  if (mods.extraRollChance && rand() * 100 < mods.extraRollChance) rolls += 1;

  const items = [];
  for (let i = 0; i < rolls; i++) {
    const guaranteed = i === 0 && type.guarantee;
    if (!guaranteed && !chance(ITEM_DROP_CHANCE)) continue;
    items.push(generateItem({
      ilvl: randInt(zone.minLv, zone.maxLv),
      minRarity: guaranteed ? type.guarantee : null,
      luck,
    }));
  }
  return items;
}
