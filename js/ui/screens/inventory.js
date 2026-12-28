// Schermata Zaino: filtri, ordinamento, vendita multipla
import { slotsFor, RARITY_MAP, INVENTORY_CAP } from '../../data/items.js';
import { hasShield } from '../../data/gear.js';
import { sellValue } from '../../systems/progression.js';
import { fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { slotIcon, icon } from '../icons.js';
import { itemTile, foreignClass } from '../components.js';
export function sortedBag(state) {
  const items = state.bag.filter((i) => ui.filter === 'all' || i.slot === ui.filter);
  const r = (i) => RARITY_MAP[i.rarity].index; const out = [...items];
  if (ui.sort === 'recent') out.reverse();
  else if (ui.sort === 'level') out.sort((a, b) => b.ilvl - a.ilvl || r(b) - r(a));
  else out.sort((a, b) => r(b) - r(a) || b.ilvl - a.ilvl);
  return out;
}
export function inventoryScreen(state) {
  const items = sortedBag(state); const slots = slotsFor(hasShield(state.player.subclass));
  const filters = [{ id: 'all', name: 'Tutti' }, ...slots.map((s) => ({ id: s.id, name: s.name }))]
    .map((f) => `<button type="button" class="chip-btn ${ui.filter === f.id ? 'selected' : ''}" data-act="filter" data-filter="${f.id}" aria-label="${f.name}">${f.id === 'all' ? 'Tutti' : slotIcon(f.id)}</button>`).join('');
  const full = state.bag.length >= INVENTORY_CAP; const foreign = state.bag.filter((i) => foreignClass(state, i)).length;
  return `<div class="inv-head"><h2 class="section-title">Zaino <span class="count ${full ? 'full' : ''}">${state.bag.length}/${INVENTORY_CAP}</span></h2>
    <button type="button" class="btn btn-ghost btn-sm" data-act="bulk-open" ${state.bag.length ? '' : 'disabled'}>Vendi scarti</button></div>
    <div class="filter-row">${filters}</div>
    <div class="sort-row"><label>Ordina per <select data-change="sort">
      <option value="rarity" ${ui.sort === 'rarity' ? 'selected' : ''}>Rarità</option><option value="level" ${ui.sort === 'level' ? 'selected' : ''}>Livello oggetto</option>
      <option value="recent" ${ui.sort === 'recent' ? 'selected' : ''}>Più recenti</option></select></label></div>
    ${full ? '<p class="warn small">Zaino pieno: i nuovi oggetti verranno venduti automaticamente.</p>' : ''}
    ${foreign ? `<p class="hint">Gli oggetti con la sigla di un’altra sottoclasse non si possono equipaggiare: contano nell’Archivio e potrai scambiarli in gilda.</p>` : ''}
    ${items.length ? `<div class="grid">${items.map((i) => itemTile(i, 'item', foreignClass(state, i))).join('')}</div>`
      : `<div class="empty">${icon('bag')}<p>${state.bag.length ? 'Nessun oggetto per questo filtro.' : 'Lo zaino è vuoto. Avvia una missione per trovare bottino!'}</p></div>`}`;
}
export const bulkCandidates = (state, maxIdx) => state.bag.filter((i) => !i.locked && RARITY_MAP[i.rarity].index <= maxIdx);
export function bulkModalHtml(state) {
  const rows = [{ idx: 0, label: 'Comuni' }, { idx: 1, label: 'Comuni e Non comuni' }, { idx: 2, label: 'Fino ai Rari' }].map((o) => {
    const list = bulkCandidates(state, o.idx); const gold = list.reduce((s, i) => s + sellValue(i), 0);
    return `<button type="button" class="row-item" data-act="bulk-sell" data-max="${o.idx}" ${list.length ? '' : 'disabled'}>
      <span class="row-main"><b>${o.label}</b><small>${list.length} oggetti · ${fmtNum(gold)} oro</small></span><span class="btn btn-ghost btn-sm">Vendi</span></button>`;
  }).join('');
  return `<h3>Vendi scarti</h3><p class="muted">Gli oggetti <b>bloccati</b> non vengono mai venduti. Gli equipaggiati nemmeno. Per ottenere materiali usa invece lo <b>smantellamento</b> nella Forgia.</p>${rows}`;
}
