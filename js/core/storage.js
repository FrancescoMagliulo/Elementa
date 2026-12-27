// Salvataggio locale (localStorage). In Fase 4 si aggiungerà il salvataggio cloud.
import { SAVE_VERSION } from './version.js';

const KEY = 'elementa.save';

export function defaultSettings() {
  return { timeScale: 1 };
}

function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  s.v = s.v || 1;
  s.settings = { ...defaultSettings(), ...(s.settings || {}) };
  s.missions = s.missions || [];
  s.bag = s.bag || [];
  s.equipped = s.equipped || {};
  s.stats = s.stats || { missionsDone: 0 };
  // Aspetto (aggiunto in v0.2.0): i salvataggi vecchi ricevono valori di default
  if (s.player) {
    if (!s.player.look) s.player.look = `${s.player.element}_m`;
    if (!s.player.aura) s.player.aura = 'element';
    if (typeof s.player.title !== 'string') s.player.title = '';
  }
  s.v = SAVE_VERSION;
  return s;
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch (e) {
    console.warn('[storage] lettura fallita', e);
    return null;
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.warn('[storage] scrittura fallita', e);
    return false;
  }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignora */ }
}

export function exportSave(state) {
  return JSON.stringify({ game: 'elementa', ...state }, null, 2);
}

export function parseImport(text) {
  const data = JSON.parse(text);
  if (!data || data.game !== 'elementa' || !data.player) throw new Error('File non valido');
  delete data.game;
  return migrate(data);
}
