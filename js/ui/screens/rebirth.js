// Schermata Rinascita: Stelle, albero dei bonus permanenti, scelta degli oggetti da portare con te
import { TREE, TREE_MAX, treeCost, REBIRTH_LEVEL, KEEP_PICK, RING_STEP, mineStartLevel } from '../../data/prestige.js';
import { rebirthPreview, treeLevel, keepCandidates, keepAlways, ringMul } from '../../systems/prestige.js';
import { fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
import { itemTile } from '../components.js';
export function rebirthScreen(state) {
  const r = state.rebirth; const pv = rebirthPreview(state);
  const tree = TREE.map((t) => { const lv = treeLevel(state, t.id); const max = lv >= TREE_MAX; const cost = treeCost(lv);
    return `<div class="tnode"><span class="t-ico">${icon(t.icon)}</span><div class="t-main"><b>${esc(t.name)} <em>${lv}/${TREE_MAX}</em></b><small>${esc(t.desc)}</small>
      <small class="t-now">Ora: ${t.id === 'min' ? `+${t.per * lv}% pietre · la miniera riparte dal livello ${mineStartLevel(lv)}` : `+${t.per * lv}${t.unit}`}${max ? '' : ` → <b>+${t.per * (lv + 1)}${t.id === 'min' ? '% pietre' : t.unit}</b>`}</small>
      <div class="bar"><i style="width:${(lv / TREE_MAX) * 100}%"></i></div></div>
      <button type="button" class="btn btn-primary btn-sm" data-act="tree-buy" data-id="${t.id}" ${max || r.stars < cost ? 'disabled' : ''}>${max ? 'Max' : `★ ${cost}`}</button></div>`; }).join('');
  return `<section class="card rb-head"><div class="rb-stars"><span class="rb-star">${icon('rebirth')}</span><div><b>${fmtNum(r.stars)}</b><small>Stelle da spendere</small></div></div>
      <div class="rb-meta"><span>Rinascite: <b>${r.count}</b></span><span>Stelle totali: <b>${fmtNum(r.total)}</b></span></div>
      <p class="hint" style="margin:6px 0 0">Ogni Rinascita rende i nemici più forti (ora <b>+${Math.round((ringMul(state) - 1) * 100)}%</b> di vita e attacco; +${Math.round(RING_STEP * 100)}% per ogni giro).</p></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Rinascere</h4>
      <p class="muted small">Al livello ${REBIRTH_LEVEL} puoi ricominciare da zero ottenendo <b>Stelle</b>: bonus permanenti che valgono in ogni giro. Il tuo viaggio riparte con nemici più duri.</p>
      <div class="rb-keep"><div><b>Tieni sempre</b><small>Imprese e obiettivi · Grande Archivio · cavalcatura · compagni e il loro equipaggiamento · pietre e incastonature negli oggetti che porti · oggetti <b>Mitici</b> · ${KEEP_PICK} altri oggetti a tua scelta</small></div>
        <div><b>Perdi</b><small>Livello, oro, punti statistica, materiali, il resto dell’equipaggiamento, zone, boss e sfide, dungeon, Torre. La miniera riparte da un livello basso (più alto con la Maestria mineraria).</small></div></div>
      <div class="rb-gain"><b>${fmtNum(pv.stars)} ★</b><small>ottenute ora: boss ${pv.bossBest} · dungeon ${pv.portals} · Torre ${pv.tower} · Mitici ${pv.mythics}</small></div>
      <button type="button" class="btn btn-primary btn-block" data-act="rebirth-open" ${pv.can ? '' : 'disabled'}>${icon('rebirth')} ${pv.can ? 'Rinasci' : esc(pv.reason)}</button></section>
    <h2 class="section-title">Albero delle Stelle</h2><section class="card tree">${tree}</section>`;
}
export function rebirthModalHtml(state) {
  const pv = rebirthPreview(state); const picks = ui.rbPicks || []; const always = keepAlways(state); const cand = keepCandidates(state);
  const tiles = cand.map((it) => itemTile(it, 'rb-pick', picks.includes(it.id) ? 'sel' : '')).join('');
  return `<h3>Rinascita</h3><p class="muted small">Tornerai al livello 1 con <b>${fmtNum(pv.stars)} Stelle</b>. Tieni <b>${always.length}</b> oggetti Mitici e scegli altri <b>${KEEP_PICK}</b> oggetti da portare con te (${picks.length}/${KEEP_PICK}).</p>
    <div class="grid rb-grid">${tiles || '<p class="muted">Nessun oggetto da scegliere.</p>'}</div>
    <button type="button" class="btn btn-primary btn-block" data-act="rebirth-go">${icon('rebirth')} Rinasci ora</button>
    <button type="button" class="btn btn-ghost btn-block" data-act="close-modal">Annulla</button>`;
}
