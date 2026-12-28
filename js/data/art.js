// Percorsi delle illustrazioni degli oggetti e dei materiali
import { itemNameIndex } from './items.js';
import { gearImage } from './gear.js';
import { weaponImage } from './weapons.js';
export function itemImage(item) {
  if (item.slot === 'arma' && item.wt) return weaponImage(item.wt, item.tier);
  if (item.sub && item.tier) return gearImage(item.sub, item.slot, item.tier);
  const idx = itemNameIndex(item);
  return idx < 0 ? null : `assets/items/${item.slot}_${idx + 1}.webp`;
}
export const materialImage = (id) => `assets/materials/${id}.webp`;
export const mountImage = (element, stage) => `assets/mounts/${element}_${Math.max(1, stage)}.webp`;
