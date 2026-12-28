// Componenti HTML riutilizzabili
import { SLOT_MAP, RARITY_MAP, AFFIX_DEFS, STAT_LABEL, INVENTORY_CAP } from '../data/items.js';
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { ZONES } from '../data/missions.js';
import { STAGE_NAMES, artStage, weaponTrait, shieldTrait } from '../data/gear.js';
import { lookArt } from '../data/appearance.js';
import { fmtStat, fmtDec, fmtNum } from '../core/format.js';
import { sellValue } from '../systems/progression.js';
import { computeStats, powerWith, isAttuned, PLUS_BONUS } from '../systems/stats.js';
import { canEquip } from '../systems/loot.js';
import { icon, slotIcon, elementIcon } from './icons.js';
import { itemImage, materialImage } from './itemart.js';
import { esc } from './dom.js';
export function findItem(state, id) {
  const inBag = state.bag.find((i) => i.id === id); if (inBag) return { item: inBag, where: 'bag' };
  for (const it of Object.values(state.equipped)) if (it && it.id === id) return { item: it, where: 'equipped' };
  return null;
}
const glow = (item) => (RARITY_MAP[item.rarity].index >= 3 ? 'glow' : '');
export const itemTitle = (item) => `${item.plus ? `+${item.plus} ` : ''}${item.name}`;
export function itemGlyph(item) {
  const src = itemImage(item);
  if (!src) return `<span class="tile-ico">${slotIcon(item.slot)}</span>`;
  return `<span class="tile-ico art-wrap"><img class="art-img" src="${src}" alt="" loading="lazy" draggable="false" onerror="this.parentNode.classList.add('noimg')"><span class="fb">${slotIcon(item.slot)}</span></span>`;
}
export function itemTile(item, act = 'item', extra = '') {
  return `<button type="button" class="tile r-${item.rarity} ${glow(item)} ${extra}" data-act="${act}" data-id="${item.id}" aria-label="${esc(item.name)}">
    ${itemGlyph(item)}<span class="tile-lv">${item.ilvl}</span>
    ${item.element ? `<span class="tile-el el-${item.element}">${elementIcon(item.element)}</span>` : ''}
    ${item.hybrid ? '<span class="tile-hy">✦</span>' : ''}${item.plus ? `<span class="tile-plus">+${item.plus}</span>` : ''}
    ${item.locked ? `<span class="tile-lock">${icon('lock')}</span>` : ''}${item.isNew ? '<span class="tile-new"></span>' : ''}
    ${extra.includes('foreign') ? `<span class="tile-sub">${esc(SUBCLASSES[item.sub].name.slice(0, 4))}.</span>` : ''}
    ${extra.includes('sel') ? `<span class="tile-check">${icon('check')}</span>` : ''}</button>`;
}
export const foreignClass = (state, item) => (item.sub && item.sub !== state.player.subclass ? 'foreign' : '');
export function affixText(a) {
  if (a.unique) return a.text;
  return AFFIX_DEFS[a.key].text(fmtDec(a.value), a.element ? ELEMENTS[a.element].name : '');
}
export const deltaBadge = (d) => d > 0 ? `<span class="delta up">▲ +${fmtNum(d)}</span>` : d < 0 ? `<span class="delta down">▼ ${fmtNum(d)}</span>` : '<span class="delta eq">ï¼ 0</span>';
// Critico e Schivata sugli oggetti sono "valore" (x10), non percentuali
export const fmtItemStat = (k, v) => (k === 'CRT' || k === 'SCH' ? `${fmtNum(v * 10)} valore` : fmtStat(k, v));
export function itemStatLines(state, item) {
  const mul = (1 + PLUS_BONUS * (item.plus || 0));
  return Object.entries(item.stats).map(([k, v]) => `<li><span>${STAT_LABEL[k]}</span><b>+${fmtItemStat(k, v * mul)}${item.plus ? ` <small class="muted">(${fmtItemStat(k, v)} base)</small>` : ''}</b></li>`).join('');
}
export function elementTag(state, item) {
  const els = item.hybrid || (item.element ? [item.element] : []);
  if (!els.length) return '';
  const att = isAttuned(item, state.player.element);
  return `<div class="el-tag el-${els[0]}">${els.map((e) => elementIcon(e)).join('')} ${item.hybrid ? 'Ibrido · ' : ''}${els.map((e) => ELEMENTS[e].name).join(' + ')}${att ? ' · Sintonia +10% statistiche' : ''}</div>`;
}
export function traitBlock(item) {
  if (!item.sub) return '';
  const t = item.slot === 'arma' ? weaponTrait(item.sub) : item.slot === 'scudo' ? shieldTrait(item.sub) : null;
  return `<div class="sub-tag"><b>${esc(SUBCLASSES[item.sub].name)}</b> · ${STAGE_NAMES[artStage(item.tier || 1) - 1]} · Qualità ${item.tier || 1}/20${t ? `<span class="trait"><b>${esc(t.name)}:</b> ${esc(t.text)}</span>` : ''}</div>`;
}
export function itemModalHtml(state, item, where) {
  const r = RARITY_MAP[item.rarity]; const slot = SLOT_MAP[item.slot]; const src = itemImage(item); const mine = canEquip(state, item);
  const affixLines = item.affixes.map((a) => `<li class="${a.unique ? 'unique' : ''}">${a.unique ? `<em>${esc(a.name)}</em> ` : ''}${esc(affixText(a))}</li>`).join('');
  let compare = ''; let actions = '';
  if (where === 'bag') {
    if (mine) compare = `<div class="compare">Se equipaggiato: Potenza ${deltaBadge(powerWith(state, item) - computeStats(state).power)}</div>`;
    else compare = `<div class="compare warn-box">Equipaggiamento della sottoclasse <b>${esc(SUBCLASSES[item.sub].name)}</b>: non puoi usarlo, ma conta nell’Archivio e potrai scambiarlo in gilda.</div>`;
    actions = `<button type="button" class="btn btn-primary" data-act="equip" data-id="${item.id}" ${mine ? '' : 'disabled'}>Equipaggia</button>
      <button type="button" class="btn btn-ghost" data-act="forge-item" data-id="${item.id}">${icon('forge')} Forgia · potenzia e riforgia</button>
      <button type="button" class="btn btn-ghost" data-act="lock" data-id="${item.id}">${icon('lock')} ${item.locked ? 'Sblocca' : 'Blocca'}</button>
      <button type="button" class="btn btn-ghost" data-act="sell" data-id="${item.id}" ${item.locked ? 'disabled' : ''}>Vendi · ${fmtNum(sellValue(item))} ${icon('coin')}</button>`;
  } else {
    actions = `<button type="button" class="btn btn-ghost" data-act="forge-item" data-id="${item.id}">${icon('forge')} Forgia · potenzia e riforgia</button>
      <button type="button" class="btn btn-ghost" data-act="unequip" data-slot="${item.slot}" ${state.bag.length >= INVENTORY_CAP ? 'disabled' : ''}>Rimuovi</button>`;
  }
  return `<div class="item-head r-${item.rarity} ${glow(item)}">
      <div class="item-ico ${src ? 'is-art' : ''}">${src ? `<img class="art-img" src="${src}" alt="" onerror="this.style.display='none'">` : slotIcon(item.slot)}</div>
      <div><h3 class="item-name">${esc(itemTitle(item))}</h3>
        <div class="muted">${r.name} · ${slot.name} · Livello oggetto ${item.ilvl}</div>${elementTag(state, item)}</div></div>
    ${traitBlock(item)}
    <ul class="stat-list">${itemStatLines(state, item)}</ul>${affixLines ? `<ul class="affix-list">${affixLines}</ul>` : ''}${compare}
    <div class="btn-col">${actions}</div>`;
}
export function slotModalHtml(state, slotId) {
  const slot = SLOT_MAP[slotId]; const eq = state.equipped[slotId]; const cur = computeStats(state).power;
  const candidates = state.bag.filter((i) => i.slot === slotId && canEquip(state, i)).map((i) => ({ item: i, delta: powerWith(state, i) - cur })).sort((a, b) => b.delta - a.delta);
  const row = (item, right) => `<button type="button" class="row-item r-${item.rarity}" data-act="item" data-id="${item.id}">
      <span class="tile mini r-${item.rarity}">${itemGlyph(item)}</span>
      <span class="row-main"><b>${esc(itemTitle(item))}</b><small>${RARITY_MAP[item.rarity].name} · Liv. ${item.ilvl}</small></span>${right}</button>`;
  return `<h3>${slot.name}</h3><h4 class="sub">Equipaggiato</h4>
    ${eq ? row(eq, '<span class="muted">Attuale</span>') : '<p class="muted">Nessun oggetto equipaggiato.</p>'}
    <h4 class="sub">Nello zaino (${candidates.length})</h4>
    ${candidates.length ? candidates.map((c) => row(c.item, deltaBadge(c.delta))).join('') : '<p class="muted">Non hai altri oggetti per questo slot.</p>'}`;
}
export function matChip(mat, have, need) {
  const short = need != null && have < need;
  return `<span class="matchip ${short ? 'short' : ''}"><img src="${materialImage(mat.id)}" alt="" onerror="this.remove()"><b>${fmtNum(have)}${need != null ? `<small>/${fmtNum(need)}</small>` : ''}</b><em>${esc(mat.name)}</em></span>`;
}
export const allMatChips = (state) => ZONES.map((z) => matChip(z.material, state.player.materials[z.material.id] || 0)).join('');
export const goldChip = (have, need) => `<span class="matchip gold ${need != null && have < need ? 'short' : ''}">${icon('coin')}<b>${fmtNum(have)}${need != null ? `<small>/${fmtNum(need)}</small>` : ''}</b><em>Oro</em></span>`;
// Eroe con arma in mano e scudo. fig = { look, tier (forma 1-3), weapon:{img,rarity}, shield:{img} }
// La forma evolve con il livello: 2 = aura con particelle e cerchio di rune, 3 = alone dorato, raggi e più luce.
export function figureHtml(fig, cls = '') {
  const st = fig.tier || 1; const n = st === 3 ? 14 : st === 2 ? 8 : 0;
  const parts = Array.from({ length: n }, (_, i) => `<i class="pt" style="--i:${i}"></i>`).join('');
  return `<div class="fig tier-${st} ${cls}">${st > 1 ? '<span class="fig-halo"></span>' : ''}
    <img class="fig-art" src="${lookArt(fig.look, st)}" alt="" draggable="false">
    ${fig.shield && fig.shield.img ? `<img class="shd" src="${fig.shield.img}" alt="" draggable="false" onerror="this.remove()">` : ''}
    ${fig.weapon && fig.weapon.img ? `<img class="wpn wr-${fig.weapon.rarity}" src="${fig.weapon.img}" alt="" draggable="false" onerror="this.remove()">` : ''}
    ${st > 1 ? '<span class="fig-glint"></span><span class="fig-runes"></span>' : ''}${st > 2 ? '<span class="fig-runes r2"></span>' : ''}
    ${n ? `<span class="fig-parts">${parts}</span>` : ''}</div>`;
}
