// Stato temporaneo dell'interfaccia (non viene salvato)
import { emptyAlloc } from '../core/storage.js';
export const freshCreate = () => ({ name: '', element: null, subclass: null, look: null, aura: 'element', title: '' });
export const ui = { tab: 'hero', zone: 1, filter: 'all', sort: 'rarity', draft: emptyAlloc(), create: freshCreate(),
  craft: { zone: 1, slot: 'arma' }, fuse: { slot: 'arma', sel: [] }, more: 'menu', arch: null };
// v0.7: personaggio mostrato nella schermata Eroe (0 = eroe, 1-2 = compagni), orientamento e rischio delle missioni
ui.charIdx = 0; ui.orient = 'bil'; ui.risk = false;
// v0.8: sezione delle missioni (missions | dungeon | tower) e livello di sfida scelto per ogni boss
ui.mTab = 'missions'; ui.challenge = {};
// v0.9: scheda della Forgia (forge | mine) e oggetti scelti per la Rinascita
ui.fTab = 'forge'; ui.rbPicks = [];
// v0.10: selezione del nuovo scavo nella Miniera
ui.digSel = { depth: 'sup', dur: 'media', stone: 'casuale' };
// v0.11: scheda aperta nella schermata Eroe (equip | stats | abil | mount), sezioni richiudibili e scheda dei boss
ui.hTab = 'equip'; ui.fold = {};
