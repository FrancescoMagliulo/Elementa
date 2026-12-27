// Illustrazioni degli oggetti: assets/items/<slot>_<numero>.webp
// Il numero corrisponde alla posizione del nome in SLOTS[].names (js/data/items.js).
import { SLOT_MAP } from '../data/items.js';
const ALIAS = { arma: { Lama: 'Spada' } }; // nomi vecchi (salvataggi v0.1)
export function itemImage(item) {
  const slot = SLOT_MAP[item.slot]; if (!slot) return null;
  let idx = -1; let best = 0;
  slot.names.forEach((n, i) => { if (item.name.startsWith(n) && n.length > best) { idx = i; best = n.length; } });
  if (idx < 0) for (const [o, n] of Object.entries(ALIAS[item.slot] || {})) if (item.name.startsWith(o)) idx = slot.names.indexOf(n);
  return idx < 0 ? null : `assets/items/${item.slot}_${idx + 1}.webp`;
}
export const materialImage = (id) => `assets/materials/${id}.webp`;
