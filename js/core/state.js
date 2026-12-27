// Stato di gioco unico + salvataggio automatico
import { loadSave, writeSave, clearSave, defaultSettings, emptyAlloc } from './storage.js';
import { SAVE_VERSION } from './version.js';
import { emit } from './events.js';
import { generateItem } from '../systems/loot.js';
let state = null; let saveTimer = null;
export const session = { start: Date.now() };
export const getState = () => state;
export const hasCharacter = () => !!(state && state.player);
export function initState() { state = loadSave(); return state; }
export function saveNow() {
  if (!state || window.__elementaNoSave) return; // __elementaNoSave: attivo durante la riparazione dal pannello di errore
  clearTimeout(saveTimer); saveTimer = null; writeSave(state);
}
const scheduleSave = () => { if (!saveTimer) saveTimer = setTimeout(saveNow, 400); };
export function mutate(fn) { const result = fn(state); scheduleSave(); emit('change'); return result; }
export function replaceState(newState) { state = newState; saveNow(); emit('change'); }
export function createCharacter({ name, element, subclass, look, aura = 'element', title = '' }) {
  const equipped = {};
  ['arma', 'armatura', 'stivali'].forEach((slotId) => {
    const it = generateItem({ ilvl: 1, slotId, rarityId: 'comune' }); it.isNew = false; equipped[slotId] = it;
  });
  state = {
    v: SAVE_VERSION, createdAt: Date.now(),
    player: { name, element, subclass, look: look || `${element}_m`, aura, title, level: 1, xp: 0, gold: 50,
      materials: {}, alloc: emptyAlloc(), respecFree: true },
    equipped, bag: [], missions: [], stats: { missionsDone: 0, wins: 0, losses: 0 }, settings: defaultSettings(),
    forge: { job: null }, bossCd: {}, bossKills: {},
  };
  saveNow(); emit('change');
}
export function resetGame() { clearSave(); state = null; emit('change'); }
export function installAutosave() {
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.addEventListener('pagehide', saveNow);
}
