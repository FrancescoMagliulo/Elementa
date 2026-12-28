// Cosa succede quando ottieni un oggetto: Archivio e contatori
import { discoverItem } from './archive.js';
import { track } from './track.js';
import { RARITY_MAP } from '../data/items.js';
export function onItemAcquired(state, item) {
  discoverItem(state, item); track(state, 'itemsFound');
  const r = RARITY_MAP[item.rarity].index; if (r >= 3) track(state, 'epicFound'); if (r >= 4) track(state, 'legendFound'); if (r >= 5) track(state, 'mythicFound'); if (r >= 6) track(state, 'ascesiFound'); if (item.wt && item.wt.startsWith('sig_')) track(state, 'sigFound');
}
