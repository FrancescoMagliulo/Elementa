// Salvataggio locale (localStorage). In Fase 4 si aggiungerà il salvataggio cloud.
import { SAVE_VERSION } from './version.js';
import { STAT_KEYS } from '../data/stats.js';
import { ZONES } from '../data/missions.js';
import { tierOfLevel, gearName } from '../data/gear.js';
import { NATIVE_TYPE, weaponName } from '../data/weapons.js';
import { SLOT_MAP, RARITY_MAP, PCT_STAT_KEYS, statGrowth } from '../data/items.js';
import { starterGear } from '../systems/companions.js';
import { freshDungeon, freshTower } from '../systems/dungeon.js';
import { freshMine } from '../systems/mine.js';
import { fixMount } from '../systems/mounts.js';
import { LEVEL_CAP, CAP_PER_ASCENSION, CAP_MAX } from '../systems/progression.js';
import { freshRebirth } from '../systems/prestige.js';
import { SOCKETS_BY_RARITY } from '../data/mine.js';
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
  s.bossCd = s.bossCd || {}; s.bossKills = s.bossKills || {}; s.bossLevel = s.bossLevel || {}; s.bossBest = s.bossBest || {};
  s.track = { ...freshTrack(), ...(s.track || {}) };          // v0.5: imprese e obiettivi
  s.archive = { found: {}, claimed: {}, ...(s.archive || {}) }; // v0.5: Grande Archivio
  s.mounts = s.mounts || { owned: {}, active: null };         // v0.5: cavalcature
  s.team = s.team || { owned: [] };                           // v0.5: compagni
  s.dungeon = { ...freshDungeon(), ...(s.dungeon || {}) }; s.tower = { ...freshTower(), ...(s.tower || {}) }; // v0.8
  // v0.9: chi ha già superato il livello 40 riceve una miniera già avviata e una scorta di pietre di benvenuto, proporzionate al livello
  if (!s.mine && s.player && s.player.level >= 40) {
    const L = s.player.level; const g = Math.max(1, Math.min(5, Math.floor((L - 40) / 12) + 1)); const stock = {};
    for (const st of ['rubino', 'smeraldo', 'zaffiro', 'topazio', 'ametista', 'opale', 'acquamarina', 'ambra']) stock[`${st}:${g}`] = 8;
    s.mine = { ...freshMine(), level: Math.max(1, Math.min(12, Math.floor((L - 40) / 5) + 1)), stock, mineral: 200, welcome: g };
  }
  for (const m of Object.values((s.mounts && s.mounts.owned) || {})) fixMount(m); // v0.11: livelli delle cavalcature
  s.mine = { ...freshMine(), ...(s.mine || {}) }; s.rebirth = { ...freshRebirth(), ...(s.rebirth || {}) }; s.rebirth.tree = s.rebirth.tree || {}; // v0.9
  // v0.6: equipaggiamento di sottoclasse a 20 livelli di qualità (si ricalcolano qualità e nome dal livello dell'oggetto)
  const allGear = () => [...s.bag, ...Object.values(s.equipped), ...Object.values((s.team && s.team.gear) || {}).flatMap((g) => Object.values(g))];
  for (const it of allGear()) {
    // v0.12: le armi hanno un tipo (wt) invece della sottoclasse; i vecchi pezzi diventano l'arma nativa della loro sottoclasse
    if (it && it.slot === 'arma' && it.sub && NATIVE_TYPE[it.sub]) { it.wt = NATIVE_TYPE[it.sub]; delete it.sub; }
    if (it && it.slot === 'arma' && it.wt) { it.tier = tierOfLevel(it.ilvl); try { it.name = weaponName(it.wt, it.tier); } catch (e) { /* ignora */ } }
    else if (it && it.sub) { it.tier = tierOfLevel(it.ilvl); try { it.name = gearName(it.sub, it.slot, it.tier); } catch (e) { /* ignora */ } }
  }
  // v0.9: incavi per le pietre (in base alla rarità) per tutti gli oggetti già esistenti
  for (const it of allGear()) { if (it && it.sockets === undefined) { it.sockets = SOCKETS_BY_RARITY[it.rarity] || 0; it.gems = []; } else if (it && !it.gems) it.gems = []; }
  // v0.8: la rarità non moltiplica più le statistiche ma dà un bonus di livello: si ricalcolano le statistiche base di ogni oggetto
  const hash01 = (str) => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
  for (const it of allGear()) {
    if (!it || it.v >= 2 || !SLOT_MAP[it.slot] || !RARITY_MAP[it.rarity]) continue;
    const eff = it.ilvl + RARITY_MAP[it.rarity].lv; const variance = 0.92 + hash01(it.id) * 0.16; const stats = {};
    for (const [stat, base] of Object.entries(SLOT_MAP[it.slot].base)) {
      const isPct = PCT_STAT_KEYS.includes(stat); const v = base * statGrowth(isPct, eff) * variance;
      stats[stat] = isPct ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
    }
    it.stats = stats; it.v = 2;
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
  if (s.player && s.rebirth && s.rebirth.count > 0) s.player.cap = Math.max(s.player.cap || 0, Math.min(CAP_MAX, LEVEL_CAP + CAP_PER_ASCENSION * s.rebirth.count)); // v0.11: il livello massimo cresce con le Rinascite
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
