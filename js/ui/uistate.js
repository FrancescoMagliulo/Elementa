// Stato temporaneo dell'interfaccia (non viene salvato)
import { emptyAlloc } from '../core/storage.js';
export const freshCreate = () => ({ name: '', element: null, subclass: null, look: null, aura: 'element', title: '' });
export const ui = { tab: 'hero', zone: 1, filter: 'all', sort: 'rarity', draft: emptyAlloc(), create: freshCreate(),
  craft: { zone: 1, slot: 'arma' }, fuse: { slot: 'arma', sel: [] }, more: 'menu', arch: null };
