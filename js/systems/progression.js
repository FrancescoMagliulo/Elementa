// Livelli, esperienza, slot missione, valore di vendita
import { RARITY_MAP } from '../data/items.js';
export const LEVEL_CAP = 100;
export const CAP_PER_ASCENSION = 10;   // ogni Rinascita porta il livello massimo oltre il 100
export const CAP_MAX = 150;
export const levelCapOf = (player) => Math.max(LEVEL_CAP, (player && player.cap) || LEVEL_CAP);
// Curva più lenta (v0.6): all'inizio resta rapida, poi cresce molto. Livello 50 ≈ 74.000 XP, livello 100 ≈ 360.000 XP.
export const xpToNext = (level) => Math.round(60 * Math.pow(level, 1.5) * (1 + level / 20));
export function addXp(player, amount) {
  let gained = 0; player.xp += amount; const cap = levelCapOf(player);
  while (player.level < cap && player.xp >= xpToNext(player.level)) { player.xp -= xpToNext(player.level); player.level += 1; gained += 1; }
  if (player.level >= cap) player.xp = 0;
  return gained;
}
export const missionSlotCount = (player) => 1 + (player.level >= 10 ? 1 : 0) + (player.level >= 25 ? 1 : 0) + (player.level >= 50 ? 1 : 0);
export const NEXT_SLOT_LEVELS = [10, 25, 50];
export function sellValue(item) {
  const mult = RARITY_MAP[item.rarity].mult;
  return Math.max(1, Math.round(4 * (1 + item.ilvl * 0.8) * mult * mult));
}
