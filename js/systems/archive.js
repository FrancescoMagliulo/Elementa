// Grande Archivio: collezione di equipaggiamento, nemici, alleati e aspetti. Bonus a gradini ogni 10% di un capitolo.
import { SLOTS, itemNameIndex } from '../data/items.js';
import { SUB_IDS, SUBCLASSES } from '../data/classes.js';
import { SUB_GEAR, SHIELD_SUBS, gearName, TIER_NAMES, artStage, STAGE_STARTS } from '../data/gear.js';
import { ZONE_ENEMIES } from '../data/enemies.js';
import { WEAPON_TYPES, WEAPON_TYPE_IDS, SIGNATURES, weaponName, weaponImage, weaponKeyId, sigId, isSig } from '../data/weapons.js';
import { MOUNTS } from '../data/mounts.js';
import { COMPANIONS } from '../data/companions.js';
import { LOOKS, LOOK_MAP } from '../data/appearance.js';
import { gearImage as gImg } from '../data/gear.js';
import { enemyImage } from '../data/enemies.js';
import { mountImage } from '../data/art.js';
import { xpToNext, addXp } from './progression.js';
export const ARCHIVE_LEVEL = 15;
export const STEP = 10; // un gradino ogni 10%
let CH = null;
export function chapters() {
  if (CH) return CH;
  const gearEntries = (slot, subs) => subs.flatMap((s) => STAGE_STARTS.map((tr, i) => ({ key: `${slot}:${s}:${i + 1}`, name: gearName(s, slot, tr), sub: `${SUBCLASSES[s].name} · ${TIER_NAMES[i]}`, img: gImg(s, slot, tr) })));
  // Armi: ogni tipo × ogni stadio, più le 9 armi firma
  const weaponEntries = [
    ...WEAPON_TYPE_IDS.flatMap((id) => STAGE_STARTS.map((tr, i) => ({ key: `arma:${weaponKeyId(id)}:${i + 1}`, name: weaponName(id, tr), sub: `${WEAPON_TYPES[id].name} · ${TIER_NAMES[i]}`, img: weaponImage(id, tr) }))),
    ...Object.entries(SIGNATURES).map(([s, g]) => ({ key: `arma:${sigId(s)}:1`, name: g.name, sub: `Arma firma · ${SUBCLASSES[s].name}`, img: weaponImage(sigId(s), 1) })),
  ];
  const acc = ['guanti', 'stivali', 'amuleto', 'anello', 'reliquia'].flatMap((slot) => SLOTS.find((x) => x.id === slot).names.map((n, i) => ({ key: `${slot}:${i}`, name: n, sub: SLOTS.find((x) => x.id === slot).name, img: `assets/items/${slot}_${i + 1}.webp` })));
  const beasts = Object.entries(ZONE_ENEMIES).flatMap(([z, d]) => [...d.mobs, d.boss].map((e) => ({ key: `b:${z}_${e.key}`, name: e.name, sub: e.key === 'b' ? 'Boss di zona' : `Zona ${z}`, img: enemyImage(z, e.key) })));
  const allies = [
    ...Object.entries(MOUNTS).flatMap(([el, m]) => m.stages.map((n, i) => ({ key: `mount:${el}:${i + 1}`, name: n, sub: 'Cavalcatura', img: mountImage(el, i + 1) }))),
    ...Object.entries(COMPANIONS).map(([s, c]) => ({ key: `comp:${s}`, name: c.name, sub: `Compagno · ${SUBCLASSES[s].name}`, img: `assets/characters/${c.look}_face.webp`, face: true })),
  ];
  const looks = LOOKS.map((l) => ({ key: `look:${l.id}`, name: l.label, sub: l.gender, img: `assets/characters/${l.id}_face.webp`, face: true }));
  CH = [
    { id: 'armi', name: 'Armi', icon: 'arma', entries: weaponEntries, per: { pctATK: 0.3 }, perText: '+0,3% Attacco' },
    { id: 'elmi', name: 'Elmi', icon: 'elmo', entries: gearEntries('elmo', SUB_IDS), per: { pctVIT: 0.2, pctDEF: 0.2 }, perText: '+0,2% Vita e Difesa' },
    { id: 'armature', name: 'Armature', icon: 'armatura', entries: gearEntries('armatura', SUB_IDS), per: { pctVIT: 0.3 }, perText: '+0,3% Vita' },
    { id: 'scudi', name: 'Scudi', icon: 'scudo', entries: gearEntries('scudo', SHIELD_SUBS), per: { dmgRed: 0.2 }, perText: '-0,2% danni subiti' },
    { id: 'accessori', name: 'Accessori', icon: 'anello', entries: acc, per: { goldPct: 0.5 }, perText: '+0,5% oro' },
    { id: 'bestiario', name: 'Bestiario', icon: 'skull', entries: beasts, per: { xpPct: 0.5 }, perText: '+0,5% esperienza' },
    { id: 'alleati', name: 'Cavalcature e compagni', icon: 'paw', entries: allies, per: { timeRed: 0.2 }, perText: '-0,2% tempo missioni' },
    { id: 'aspetti', name: 'Aspetti', icon: 'hero', entries: looks, per: { flatFOR: 0.5 }, perText: '+0,5 Fortuna' },
  ];
  return CH;
}
export const OVERALL = [{ pct: 25, mods: { pctATK: 1, pctVIT: 1 } }, { pct: 50, mods: { xpPct: 3, goldPct: 3 } }, { pct: 75, mods: { pctDEF: 2, pctVEL: 2 } }, { pct: 100, mods: { pctATK: 3, pctVIT: 3, xpPct: 5, goldPct: 5 } }];
export const overallText = (m) => Object.entries(m).map(([k, v]) => `${{ pctATK: 'Attacco', pctVIT: 'Vita', pctDEF: 'Difesa', pctVEL: 'Velocità', xpPct: 'Esperienza', goldPct: 'Oro' }[k]} +${v}%`).join(' · ');

export const discover = (state, key) => { if (key && !state.archive.found[key]) { state.archive.found[key] = 1; return true; } return false; };
export function designKey(item) {
  if (item.slot === 'arma' && item.wt) return `arma:${weaponKeyId(item.wt)}:${isSig(item.wt) ? 1 : artStage(item.tier || 1)}`;
  if (item.sub && item.tier) return `${item.slot}:${item.sub}:${artStage(item.tier)}`;
  if (['guanti', 'stivali', 'amuleto', 'anello', 'reliquia'].includes(item.slot)) { const i = itemNameIndex(item); return i >= 0 ? `${item.slot}:${i}` : null; }
  return null;
}
export const discoverItem = (state, item) => discover(state, designKey(item));
// Segna come scoperto tutto ciò che il giocatore già possiede o sta usando
export function syncArchive(state) {
  if (!state.player) return;
  for (const it of [...state.bag, ...Object.values(state.equipped)]) if (it) discoverItem(state, it);
  discover(state, `look:${state.player.look}`);
  for (const [el, m] of Object.entries(state.mounts.owned)) for (let s = 1; s <= m.stage; s++) discover(state, `mount:${el}:${s}`);
  for (const c of state.team.owned) discover(state, `comp:${c}`);
}
export function chapterStats(state, ch) {
  const found = ch.entries.filter((e) => state.archive.found[e.key]).length; const total = ch.entries.length;
  const pct = Math.floor((100 * found) / total); const steps = Math.floor(pct / STEP);
  return { found, total, pct, steps, claimed: state.archive.claimed[ch.id] || 0 };
}
export function overallPct(state) {
  const all = chapters().flatMap((c) => c.entries); const f = all.filter((e) => state.archive.found[e.key]).length;
  return Math.floor((100 * f) / all.length);
}
// Bonus permanenti: unità per gradino raggiunto + gradini globali
export function archiveMods(state) {
  const out = {}; const add = (k, v) => { out[k] = (out[k] || 0) + v; };
  if (!state.player || state.player.level < ARCHIVE_LEVEL) return out;
  for (const ch of chapters()) { const { steps } = chapterStats(state, ch); for (const [k, v] of Object.entries(ch.per)) add(k, v * steps); }
  const op = overallPct(state); for (const o of OVERALL) if (op >= o.pct) for (const [k, v] of Object.entries(o.mods)) add(k, v);
  return out;
}
export const stepXp = (state, step) => Math.round(xpToNext(state.player.level) * 0.06 * step);
export function claimStep(state, chId) {
  const ch = chapters().find((c) => c.id === chId); if (!ch) return { error: 'Capitolo non trovato' };
  const st = chapterStats(state, ch); if (st.claimed >= st.steps) return { error: 'Niente da riscuotere' };
  const step = st.claimed + 1; const xp = stepXp(state, step);
  state.archive.claimed[chId] = step; const lv = addXp(state.player, xp); return { ok: true, xp, step, levelUps: lv };
}
export const claimableSteps = (state) => chapters().reduce((s, ch) => { const st = chapterStats(state, ch); return s + Math.max(0, st.steps - st.claimed); }, 0);
