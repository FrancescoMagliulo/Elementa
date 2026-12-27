// Salvataggio locale (localStorage). In Fase 4 si aggiungerà il salvataggio cloud.
import { SAVE_VERSION } from './version.js';
import { STAT_KEYS } from '../data/stats.js';
const KEY = 'elementa.save';
export const defaultSettings = () => ({ timeScale: 1, posture: 'bil' });
export const emptyAlloc = () => Object.fromEntries(STAT_KEYS.map((k) => [k, 0]));
function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  s.v = s.v || 1;
  s.settings = { ...defaultSettings(), ...(s.settings || {}) };
  s.missions = s.missions || []; s.bag = s.bag || []; s.equipped = s.equipped || {};
  s.stats = s.stats || { missionsDone: 0 };
  s.stats.wins = s.stats.wins || 0; s.stats.losses = s.stats.losses || 0;
  s.forge = s.forge || { job: null };                  // v0.4: forgia
  s.bossCd = s.bossCd || {}; s.bossKills = s.bossKills || {};
  if (s.player) {
    if (!s.player.look) s.player.look = `${s.player.element}_m`;           // v0.2: aspetto
    if (!s.player.aura) s.player.aura = 'element';
    if (typeof s.player.title !== 'string') s.player.title = '';
    s.player.alloc = { ...emptyAlloc(), ...(s.player.alloc || {}) };        // v0.3: punti statistica
    if (s.player.respecFree === undefined) s.player.respecFree = true;
    s.player.materials = s.player.materials || {};
  }
  s.v = SAVE_VERSION;
  return s;
}
export function loadSave() {
  try { const raw = localStorage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : null; }
  catch (e) { console.warn('[storage] lettura fallita', e); return null; }
}
export function writeSave(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { console.warn('[storage] scrittura fallita', e); return false; }
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch (e) { /* ignora */ } }
export const exportSave = (state) => JSON.stringify({ game: 'elementa', ...state }, null, 2);
export function parseImport(text) {
  const data = JSON.parse(text);
  if (!data || data.game !== 'elementa' || !data.player) throw new Error('File non valido');
  delete data.game;
  return migrate(data);
}
