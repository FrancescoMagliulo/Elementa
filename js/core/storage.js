// Salvataggio locale (localStorage). In Fase 4 si aggiungerà il salvataggio cloud.
import { SAVE_VERSION } from './version.js';
import { STAT_KEYS } from '../data/stats.js';
import { ZONES } from '../data/missions.js';
import { tierOfLevel, gearName } from '../data/gear.js';
import { starterGear } from '../systems/companions.js';
const KEY = 'elementa.save';
export const defaultSettings = () => ({ timeScale: 1, posture: 'bil' });
export const emptyAlloc = () => Object.fromEntries(STAT_KEYS.map((k) => [k, 0]));
export const freshTrack = () => ({ counters: {}, daily: null, ach: {} });
function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  s.v = s.v || 1;
  s.settings = { ...defaultSettings(), ...(s.settings || {}) };
  s.missions = s.missions || []; s.bag = s.bag || []; s.equipped = s.equipped || {};
  s.stats = s.stats || { missionsDone: 0 };
  s.stats.wins = s.stats.wins || 0; s.stats.losses = s.stats.losses || 0;
  s.forge = s.forge || { job: null };                        // v0.4: forgia e boss
  s.bossCd = s.bossCd || {}; s.bossKills = s.bossKills || {};
  s.track = { ...freshTrack(), ...(s.track || {}) };          // v0.5: imprese e obiettivi
  s.archive = { found: {}, claimed: {}, ...(s.archive || {}) }; // v0.5: Grande Archivio
  s.mounts = s.mounts || { owned: {}, active: null };         // v0.5: cavalcature
  s.team = s.team || { owned: [] };                           // v0.5: compagni
  // v0.6: equipaggiamento di sottoclasse a 20 livelli di qualità (si ricalcolano qualità e nome dal livello dell'oggetto)
  for (const it of [...s.bag, ...Object.values(s.equipped)]) {
    if (it && it.sub) { it.tier = tierOfLevel(it.ilvl); try { it.name = gearName(it.sub, it.slot, it.tier); } catch (e) { /* ignora */ } }
  }
  // v0.6: le zone si aprono battendo il boss della precedente. Chi aveva già raggiunto un livello mantiene le zone 1-5 che poteva usare.
  if (s.zoneMax === undefined && s.player) s.zoneMax = Math.max(1, ...ZONES.filter((z) => z.id <= 5 && s.player.level >= z.minLv).map((z) => z.id));
  if (s.zoneMax === undefined) s.zoneMax = 1;
  if (s.player) {
    if (!s.player.look) s.player.look = `${s.player.element}_m`;
    if (!s.player.aura) s.player.aura = 'element';
    if (typeof s.player.title !== 'string') s.player.title = '';
    s.player.alloc = { ...emptyAlloc(), ...(s.player.alloc || {}) };
    if (s.player.respecFree === undefined) s.player.respecFree = true;
    s.player.materials = s.player.materials || {};
    // v0.7: i punti statistica si comprano con l'oro. Quelli non ancora spesi diventano una "banca" di punti gratuiti.
    if (s.player.freePoints === undefined) {
      const spent = STAT_KEYS.reduce((n, k) => n + (s.player.alloc[k] || 0), 0);
      s.player.freePoints = Math.max(0, (s.player.level - 1) * 4 - spent); s.player.freeAllocated = spent; s.player.statSpent = 0;
    }
    // v0.7: compagni scelti per sempre (max 2) con equipaggiamento proprio
    const prev = (s.team.active && s.team.active.length ? s.team.active : s.team.owned) || [];
    s.team.owned = prev.filter((x, i) => prev.indexOf(x) === i && x !== s.player.subclass).slice(0, 2); s.team.gear = s.team.gear || {}; delete s.team.active;
    for (const sub of s.team.owned) if (!s.team.gear[sub]) s.team.gear[sub] = starterGear(sub, s.player.level);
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
