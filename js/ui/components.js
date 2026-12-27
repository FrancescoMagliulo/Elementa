// Componenti HTML riutilizzabili
import { SLOT_MAP, RARITY_MAP, AFFIX_DEFS, STAT_LABEL, INVENTORY_CAP } from '../data/items.js';
import { ELEMENTS } from '../data/elements.js';
import { fmtStat, fmtDec, fmtNum } from '../core/format.js';
import { sellValue } from '../systems/progression.js';
import { computeStats, powerWith } from '../systems/stats.js';
import { icon, slotIcon, elementIcon } from './icons.js';
import { itemImage } from './itemart.js';
import { esc } from './dom.js';
export function findItem(state, id) {
  const inBag = state.bag.find((i) => i.id === id); if (inBag) return { item: inBag, where: 'bag' };
  for (const it of Object.values(state.equipped)) if (it && it.id === id) return { item: it, where: 'equipped' };
  return null;
}
const glow = (item) => (RARITY_MAP[item.rarity].index >= 3 ? 'glow' : '');
// Disegno dell'oggetto: illustrazione (con icona di riserva se il file manca)
export function itemGlyph(item) {
  const src = itemImage(item);
  if (!src) return `<span class="tile-ico">${slotIcon(item.slot)}</span>`;
  return `<span class="tile-ico art-wrap"><img class="art-img" src="${src}" alt="" loading="lazy" draggable="false" onerror="this.parentNode.classList.add('noimg')"><span class="fb">${slotIcon(item.slot)}</span></span>`;
}
export function itemTile(item) {
  return `<button type="button" class="tile r-${item.rarity} ${glow(item)}" data-act="item" data-id="${item.id}" aria-label="${esc(item.name)}">
    ${itemGlyph(item)}<span class="tile-lv">${item.ilvl}</span>
    ${item.element ? `<span class="tile-el el-${item.element}">${elementIcon(item.element)}</span>` : ''}
    ${item.locked ? `<span class="tile-lock">${icon('lock')}</span>` : ''}${item.isNew ? '<span class="tile-new"></span>' : ''}</button>`;
}
export function affixText(a) {
  if (a.unique) return a.text;
  return AFFIX_DEFS[a.key].text(fmtDec(a.value), a.element ? ELEMENTS[a.element].name : '');
}
function deltaBadge(d) {
  if (d > 0) return `<span class="delta up">▲ +${fmtNum(d)}</span>`;
  if (d < 0) return `<span class="delta down">▼ ${fmtNum(d)}</span>`;
  return '<span class="delta eq">＝ 0</span>';
}
export function itemModalHtml(state, item, where) {
  const r = RARITY_MAP[item.rarity]; const slot = SLOT_MAP[item.slot]; const src = itemImage(item);
  const attuned = item.element && item.element === state.player.element;
  const statLines = Object.entries(item.stats).map(([k, v]) => `<li><span>${STAT_LABEL[k]}</span><b>+${fmtStat(k, v)}</b></li>`).join('');
  const affixLines = item.affixes.map((a) => `<li class="${a.unique ? 'unique' : ''}">${a.unique ? `<em>${esc(a.name)}</em> ` : ''}${esc(affixText(a))}</li>`).join('');
  let compare = ''; let actions = '';
  if (where === 'bag') {
    const delta = powerWith(state, item) - computeStats(state).power;
    compare = `<div class="compare">Se equipaggiato: Potenza ${deltaBadge(delta)}</div>`;
    actions = `<button type="button" class="btn btn-primary" data-act="equip" data-id="${item.id}">Equipaggia</button>
      <button type="button" class="btn btn-ghost" data-act="lock" data-id="${item.id}">${icon('lock')} ${item.locked ? 'Sblocca' : 'Blocca'}</button>
      <button type="button" class="btn btn-ghost" data-act="sell" data-id="${item.id}" ${item.locked ? 'disabled' : ''}>Vendi · ${fmtNum(sellValue(item))} ${icon('coin')}</button>`;
  } else {
    actions = `<button type="button" class="btn btn-ghost" data-act="unequip" data-slot="${item.slot}" ${state.bag.length >= INVENTORY_CAP ? 'disabled' : ''}>Rimuovi</button>`;
  }
  return `<div class="item-head r-${item.rarity} ${glow(item)}">
      <div class="item-ico ${src ? 'is-art' : ''}">${src ? `<img class="art-img" src="${src}" alt="" onerror="this.style.display='none'">` : slotIcon(item.slot)}</div>
      <div><h3 class="item-name">${esc(item.name)}</h3>
        <div class="muted">${r.name} · ${slot.name} · Livello oggetto ${item.ilvl}</div>
        ${item.element ? `<div class="el-tag el-${item.element}">${elementIcon(item.element)} ${ELEMENTS[item.element].name}${attuned ? ' · Sintonia +10% statistiche' : ''}</div>` : ''}</div></div>
    <ul class="stat-list">${statLines}</ul>${affixLines ? `<ul class="affix-list">${affixLines}</ul>` : ''}${compare}
    <div class="btn-col">${actions}</div>`;
}
export function slotModalHtml(state, slotId) {
  const slot = SLOT_MAP[slotId]; const eq = state.equipped[slotId]; const cur = computeStats(state).power;
  const candidates = state.bag.filter((i) => i.slot === slotId).map((i) => ({ item: i, delta: powerWith(state, i) - cur })).sort((a, b) => b.delta - a.delta);
  const row = (item, right) => `<button type="button" class="row-item r-${item.rarity}" data-act="item" data-id="${item.id}">
      <span class="tile mini r-${item.rarity}">${itemGlyph(item)}</span>
      <span class="row-main"><b>${esc(item.name)}</b><small>${RARITY_MAP[item.rarity].name} · Liv. ${item.ilvl}</small></span>${right}</button>`;
  return `<h3>${slot.name}</h3><h4 class="sub">Equipaggiato</h4>
    ${eq ? row(eq, '<span class="muted">Attuale</span>') : '<p class="muted">Nessun oggetto equipaggiato.</p>'}
    <h4 class="sub">Nello zaino (${candidates.length})</h4>
    ${candidates.length ? candidates.map((c) => row(c.item, deltaBadge(c.delta))).join('') : '<p class="muted">Non hai altri oggetti per questo slot.</p>'}`;
}
