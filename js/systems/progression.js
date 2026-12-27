// Livelli, esperienza, slot missione, valore di vendita
import { RARITY_MAP } from '../data/items.js';

export const LEVEL_CAP = 50;

export const xpToNext = (level) => Math.round(60 * Math.pow(level, 1.5));

// Aggiunge XP al giocatore e restituisce quanti livelli ha guadagnato
export function addXp(player, amount) {
  let gained = 0;
  player.xp += amount;
  while (player.level < LEVEL_CAP && player.xp >= xpToNext(player.level)) {
    player.xp -= xpToNext(player.level);
    player.level += 1;
    gained += 1;
  }
  if (player.level >= LEVEL_CAP) player.xp = 0;
  return gained;
}

export function missionSlotCount(player) {
  return 1 + (player.level >= 10 ? 1 : 0) + (player.level >= 25 ? 1 : 0);
}

export const NEXT_SLOT_LEVELS = [10, 25];

export function sellValue(item) {
  const mult = RARITY_MAP[item.rarity].mult;
  return Math.max(1, Math.round(4 * (1 + item.ilvl * 0.8) * mult * mult));
}
