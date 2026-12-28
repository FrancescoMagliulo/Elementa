// Stato di gioco unico + salvataggio automatico
import { loadSave, writeSave, clearSave, defaultSettings, emptyAlloc, freshTrack } from './storage.js';
import { SAVE_VERSION } from './version.js';
import { emit } from './events.js';
import { generateItem } from '../systems/loot.js';
import { syncArchive } from '../systems/archive.js';
import { freshDungeon, freshTower } from '../systems/dungeon.js';
import { freshMine } from '../systems/mine.js';
import { MINE_UNLOCK_LEVEL } from '../data/mine.js';
// La miniera inizia a produrre dal momento in cui si sblocca (livello 40)
const startMine = () => { if (state && state.player && state.mine && state.player.level >= MINE_UNLOCK_LEVEL && state.mine.since == null) state.mine.since = Date.now(); };
import { freshRebirth } from '../systems/prestige.js';
import { hasShield } from '../data/gear.js';
let state = null; let saveTimer = null;
export const session = { start: Date.now() };
export const getState = () => state;
export const hasCharacter = () => !!(state && state.player);
export function initState() { state = loadSave(); if (state && state.player) { syncArchive(state); startMine(); } return state; }
export function saveNow() {
  if (!state || window.__elementaNoSave) return; // __elementaNoSave: attivo durante la riparazione dal pannello di errore
  clearTimeout(saveTimer); saveTimer = null; writeSave(state);
}
const scheduleSave = () => { if (!saveTimer) saveTimer = setTimeout(saveNow, 400); };
export function mutate(fn) { const result = fn(state); if (state && state.player) { syncArchive(state); startMine(); } scheduleSave(); emit('change'); return result; }
export function replaceState(newState) { state = newState; if (state && state.player) syncArchive(state); saveNow(); emit('change'); }
export function createCharacter({ name, element, subclass, look, aura = 'element', title = '' }) {
  const equipped = {}; const ctx = { sub: subclass, lvl: 1 };
  ['arma', 'armatura', 'stivali', ...(hasShield(subclass) ? ['scudo'] : [])].forEach((slotId) => {
    const it = generateItem({ ilvl: 1, slotId, rarityId: 'comune', ctx }); it.isNew = false; equipped[slotId] = it;
  });
  state = {
    v: SAVE_VERSION, createdAt: Date.now(),
    player: { name, element, subclass, look: look || `${element}_m`, aura, title, level: 1, xp: 0, gold: 50, materials: {}, alloc: emptyAlloc(), respecFree: true, freePoints: 0, freeAllocated: 0, statSpent: 0 },
    equipped, bag: [], missions: [], stats: { missionsDone: 0, wins: 0, losses: 0 }, settings: defaultSettings(),
    forge: { job: null }, bossCd: {}, bossKills: {}, bossLevel: {}, bossBest: {}, zoneMax: 1, track: freshTrack(), archive: { found: {}, claimed: {} }, mounts: { owned: {}, active: null }, team: { owned: [], gear: {} }, dungeon: freshDungeon(), tower: freshTower(), mine: freshMine(), rebirth: freshRebirth(),
  };
  syncArchive(state); saveNow(); emit('change');
}
export function resetGame() { clearSave(); state = null; emit('change'); }
export function installAutosave() {
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.addEventListener('pagehide', saveNow);
}
