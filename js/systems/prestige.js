// Rinascita (prestigio) e Stelle (v0.9)
import { REBIRTH_LEVEL, TREE, TREE_MAP, TREE_MAX, treeCost, mineStartLevel, starFormula, KEEP_PICK } from '../data/prestige.js';
import { LEVEL_CAP, CAP_PER_ASCENSION, CAP_MAX, levelCapOf } from './progression.js';
import { emptyAlloc } from '../core/storage.js';
import { generateItem } from './loot.js';
import { freshMine } from './mine.js';
import { freshDungeon, freshTower } from './dungeon.js';
import { PORTALS } from '../data/dungeons.js';
import { hasShield } from '../data/gear.js';
import { isTopRarity } from '../data/items.js';
export const freshRebirth = () => ({ count: 0, stars: 0, total: 0, tree: {} });
export const treeLevel = (state, id) => (state.rebirth.tree && state.rebirth.tree[id]) || 0;
// Bonus permanenti delle Stelle (vanno in collectMods)
export function starMods(state) {
  const out = {}; if (!state.rebirth) return out;
  for (const t of TREE) { const lv = treeLevel(state, t.id); if (lv > 0 && t.key !== 'mineOut') out[t.key] = (out[t.key] || 0) + t.per * lv; }
  return out;
}
export const mineOutputBonus = (state) => (state.rebirth ? (TREE_MAP.min.per * treeLevel(state, 'min')) : 0);
export const ringMul = (state) => 1 + 0.12 * ((state.rebirth && state.rebirth.count) || 0);
export function buyTree(state, id) {
  const t = TREE_MAP[id]; if (!t) return { error: 'Bonus non trovato' }; const lv = treeLevel(state, id);
  if (lv >= TREE_MAX) return { error: 'Già al massimo' }; const cost = treeCost(lv); if (state.rebirth.stars < cost) return { error: 'Stelle insufficienti' };
  state.rebirth.stars -= cost; state.rebirth.tree[id] = lv + 1; return { ok: true, level: lv + 1 };
}
const allGear = (state) => [...state.bag, ...Object.values(state.equipped).filter(Boolean)];
export function rebirthPreview(state) {
  const bossBest = Object.values(state.bossBest || {}).reduce((a, b) => a + b, 0); const portals = Object.values(state.dungeon.cleared || {}).filter((n) => n > 0).length;
  const mythics = allGear(state).reduce((n, i) => n + (i.rarity === 'ascesi' ? 2 : i.rarity === 'mitico' ? 1 : 0), 0);
  const stars = starFormula({ bossBest, portals, tower: state.tower.best || 0, mythics, count: state.rebirth.count });
  return { stars, bossBest, portals, tower: state.tower.best || 0, mythics, can: state.player.level >= levelCapOf(state.player), reason: state.player.level >= levelCapOf(state.player) ? '' : `Si sblocca al livello ${levelCapOf(state.player)}` };
}
// Oggetti che si possono scegliere per portarli con te (i Mitici si tengono sempre)
export const keepCandidates = (state) => allGear(state).filter((i) => !isTopRarity(i));
export const keepAlways = (state) => allGear(state).filter((i) => isTopRarity(i));
export function rebirth(state, pickedIds = [], now = Date.now()) {
  const pv = rebirthPreview(state); if (!pv.can) return { error: pv.reason };
  const cand = keepCandidates(state); const picked = pickedIds.slice(0, KEEP_PICK).map((id) => cand.find((i) => i.id === id)).filter(Boolean);
  const kept = [...keepAlways(state), ...picked]; const p = state.player;
  // equipaggiamento di partenza (3 pezzi comuni)
  const equipped = {}; const ctx = { sub: p.subclass, lvl: 1 };
  for (const slotId of ['arma', 'armatura', 'stivali', ...(hasShield(p.subclass) ? ['scudo'] : [])]) { const it = generateItem({ ilvl: 1, slotId, rarityId: 'comune', ctx }); it.isNew = false; equipped[slotId] = it; }
  state.rebirth.stars += pv.stars; state.rebirth.total += pv.stars; state.rebirth.count += 1;
  p.cap = Math.min(CAP_MAX, LEVEL_CAP + CAP_PER_ASCENSION * state.rebirth.count); // il livello massimo sale a ogni Rinascita
  p.level = 1; p.xp = 0; p.gold = 50; p.alloc = emptyAlloc(); p.freePoints = 0; p.freeAllocated = 0; p.statSpent = 0; p.respecFree = true; p.materials = {};
  state.equipped = equipped; state.bag = kept.map((i) => ({ ...i, isNew: false })); state.missions = []; state.forge = { job: null };
  state.bossCd = {}; state.bossKills = {}; state.bossLevel = {}; state.bossBest = {}; state.zoneMax = 1;
  state.dungeon = freshDungeon(); state.tower = freshTower();
  const keepStock = state.mine.stock; state.mine = { ...freshMine(), stock: keepStock, level: mineStartLevel(treeLevel(state, 'min')), since: now };
  return { ok: true, stars: pv.stars, kept: kept.length, count: state.rebirth.count };
}
