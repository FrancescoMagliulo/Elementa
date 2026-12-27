// Stato di gioco unico + salvataggio automatico
import { loadSave, writeSave, clearSave, defaultSettings } from './storage.js';
import { SAVE_VERSION } from './version.js';
import { emit } from './events.js';
import { generateItem } from '../systems/loot.js';

let state = null;
let saveTimer = null;

// Momento in cui l'app è stata aperta: serve a capire cosa è stato guadagnato "offline"
export const session = { start: Date.now() };

export const getState = () => state;
export const hasCharacter = () => !!(state && state.player);

export function initState() {
  state = loadSave();
  return state;
}

export function saveNow() {
  if (!state) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  writeSave(state);
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(saveNow, 400);
}

// Tutte le modifiche allo stato passano da qui: salva e aggiorna la UI
export function mutate(fn) {
  const result = fn(state);
  scheduleSave();
  emit('change');
  return result;
}

export function replaceState(newState) {
  state = newState;
  saveNow();
  emit('change');
}

export function createCharacter({ name, element, subclass, look, aura = 'element', title = '' }) {
  const starter = [
    generateItem({ ilvl: 1, slotId: 'arma', rarityId: 'comune' }),
    generateItem({ ilvl: 1, slotId: 'armatura', rarityId: 'comune' }),
    generateItem({ ilvl: 1, slotId: 'stivali', rarityId: 'comune' }),
  ];
  const equipped = {};
  starter.forEach((it) => { it.isNew = false; equipped[it.slot] = it; });

  state = {
    v: SAVE_VERSION,
    createdAt: Date.now(),
    player: {
      name, element, subclass,
      look: look || `${element}_m`, aura, title,
      level: 1, xp: 0, gold: 50,
      materials: {},
    },
    equipped,
    bag: [],
    missions: [],
    stats: { missionsDone: 0 },
    settings: defaultSettings(),
  };
  saveNow();
  emit('change');
}

export function resetGame() {
  clearSave();
  state = null;
  emit('change');
}

// Salva quando l'app va in background o viene chiusa
export function installAutosave() {
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.addEventListener('pagehide', saveNow);
}
