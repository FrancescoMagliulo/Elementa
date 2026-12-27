// Schermata Zaino: filtri, ordinamento, vendita multipla
import { SLOTS, RARITY_MAP, INVENTORY_CAP } from '../../data/items.js';
import { computeStats, powerWith } from '../../systems/stats.js';
import { sellValue } from '../../systems/progression.js';
import { fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { slotIcon, icon } from '../icons.js';
import { itemTile } from '../components.js';

export function sortedBag(state) {
  const items = state.bag.filter((i) => ui.filter === 'all' || i.slot === ui.filter);
  const r = (i) => RARITY_MAP[i.rarity].index;
  const cmp = {
    rarity: (a, b) => r(b) - r(a) || b.ilvl - a.ilvl,
    level: (a, b) => b.ilvl - a.ilvl || r(b) - r(a),
    recent: () => 0,
  }[ui.sort];
  const out = [...items];
  if (ui.sort === 'recent') out.reverse();
  else out.sort(cmp);
  return out;
}

export function inventoryScreen(state) {
  const items = sortedBag(state);
  const filters = [{ id: 'all', name: 'Tutti' }, ...SLOTS.map((s) => ({ id: s.id, name: s.name }))]
    .map((f) => `<button type="button" class="chip-btn ${ui.filter === f.id ? 'selected' : ''}" data-act="filter" data-filter="${f.id}" aria-label="${f.name}">
      ${f.id === 'all' ? 'Tutti' : slotIcon(f.id)}</button>`).join('');

  const full = state.bag.length >= INVENTORY_CAP;
  return `
  <div class="inv-head">
    <h2 class="section-title">Zaino <span class="count ${full ? 'full' : ''}">${state.bag.length}/${INVENTORY_CAP}</span></h2>
    <button type="button" class="btn btn-ghost btn-sm" data-act="bulk-open" ${state.bag.length ? '' : 'disabled'}>Vendi scarti</button>
  </div>
  <div class="filter-row">${filters}</div>
  <div class="sort-row">
    <label>Ordina per
      <select data-change="sort">
        <option value="rarity" ${ui.sort === 'rarity' ? 'selected' : ''}>Rarità</option>
        <option value="level" ${ui.sort === 'level' ? 'selected' : ''}>Livello oggetto</option>
        <option value="recent" ${ui.sort === 'recent' ? 'selected' : ''}>Più recenti</option>
      </select>
    </label>
  </div>
  ${full ? '<p class="warn small">Zaino pieno: i nuovi oggetti verranno venduti automaticamente.</p>' : ''}
  ${items.length
    ? `<div class="grid">${items.map(itemTile).join('')}</div>`
    : `<div class="empty">${icon('bag')}<p>${state.bag.length ? 'Nessun oggetto per questo filtro.' : 'Lo zaino è vuoto. Avvia una missione per trovare bottino!'}</p></div>`}`;
}

// Elenco degli oggetti vendibili in blocco (non bloccati, fino a una certa rarità)
export function bulkCandidates(state, maxRarityIndex) {
  return state.bag.filter((i) => !i.locked && RARITY_MAP[i.rarity].index <= maxRarityIndex);
}

export function bulkModalHtml(state) {
  const opts = [
    { idx: 0, label: 'Comuni' },
    { idx: 1, label: 'Comuni e Non comuni' },
    { idx: 2, label: 'Fino ai Rari' },
  ];
  const rows = opts.map((o) => {
    const list = bulkCandidates(state, o.idx);
    const gold = list.reduce((s, i) => s + sellValue(i), 0);
    return `<button type="button" class="row-item" data-act="bulk-sell" data-max="${o.idx}" ${list.length ? '' : 'disabled'}>
      <span class="row-main"><b>${o.label}</b><small>${list.length} oggetti · ${fmtNum(gold)} oro</small></span>
      <span class="btn btn-ghost btn-sm">Vendi</span></button>`;
  }).join('');
  return `<h3>Vendi scarti</h3>
    <p class="muted">Gli oggetti <b>bloccati</b> non vengono mai venduti. Gli equipaggiati nemmeno.</p>${rows}`;
}
