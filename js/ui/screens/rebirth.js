// Schermata Rinascita: Stelle, albero dei bonus permanenti, scelta degli oggetti da portare con te
import { TREE, TREE_MAX, treeCost, KEEP_PICK, RING_STEP, mineStartLevel } from '../../data/prestige.js';
import { levelCapOf, LEVEL_CAP, CAP_PER_ASCENSION, CAP_MAX } from '../../systems/progression.js';
import { rebirthPreview, treeLevel, keepCandidates, keepAlways, ringMul } from '../../systems/prestige.js';
import { fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
import { itemTile, ascBadge, ascCount } from '../components.js';
import { ascTier, ascImage, roman, ASC_TIERS, nextTierAt } from '../../data/prestige.js';
const tiersHtml = (n) => ASC_TIERS.map((t) => `<div class="atier ${n >= t.from ? 'on' : ''}"><img src="assets/ascension/${t.img}.webp" alt=""><b>${esc(t.name)}</b><small>${t.from === 1 ? '1ª Ascesa' : `dalla ${t.from}ª`}</small></div>`).join('');
export function rebirthScreen(state) {
  const r = state.rebirth; const pv = rebirthPreview(state); const n = r.count; const t = n ? ascTier(n) : null; const nx = nextTierAt(n);
  const asc = `<section class="card asc-card ${n ? 'on' : ''}" ${t ? `style="--ac:${t.color}"` : ''}>${n ? `<div class="asc-big">${ascBadge(state, 84, 'big')}<div><b>Ascesa ${roman(n)}</b><small>${esc(t.name)}${nx ? ` · prossimo emblema alla ${nx}ª Ascesa` : ' · emblema massimo'}</small></div></div>`
    : '<p class="muted small" style="margin:0 0 8px">Chi rinasce ottiene un <b>emblema dell’Ascesa</b>, un numero romano e una cornice dorata: si vedono sul ritratto, nella barra in alto e nella scheda Eroe. Non si torna a essere «un normale livello 1».</p>'}
    <div class="atiers">${tiersHtml(n)}</div></section>`;
  const tree = TREE.map((t) => { const lv = treeLevel(state, t.id); const max = lv >= TREE_MAX; const cost = treeCost(lv);
    return `<div class="tnode"><span class="t-ico">${icon(t.icon)}</span><div class="t-main"><b>${esc(t.name)} <em>${lv}/${TREE_MAX}</em></b><small>${esc(t.desc)}</small>
      <small class="t-now">Ora: ${t.id === 'min' ? `+${t.per * lv}% pietre · la miniera riparte dal livello ${mineStartLevel(lv)}` : `+${t.per * lv}${t.unit}`}${max ? '' : ` → <b>+${t.per * (lv + 1)}${t.id === 'min' ? '% pietre' : t.unit}</b>`}</small>
      <div class="bar"><i style="width:${(lv / TREE_MAX) * 100}%"></i></div></div>
      <button type="button" class="btn btn-primary btn-sm" data-act="tree-buy" data-id="${t.id}" ${max || r.stars < cost ? 'disabled' : ''}>${max ? 'Max' : `★ ${cost}`}</button></div>`; }).join('');
  return `<div class="mine-banner rb-banner" style="background-image:linear-gradient(rgba(10,8,16,.1),rgba(10,8,16,.9)),url(assets/mine/rebirth.webp)"><h2>Rinascita</h2><small>${n ? `Ascesa ${roman(n)}` : `Livello ${levelCapOf(state.player)}`}</small></div>${asc}<section class="card rb-head"><div class="rb-stars"><span class="rb-star">${icon('rebirth')}</span><div><b>${fmtNum(r.stars)}</b><small>Stelle da spendere</small></div></div>
      <div class="rb-meta"><span>Rinascite: <b>${r.count}</b></span><span>Stelle totali: <b>${fmtNum(r.total)}</b></span></div>
      <p class="hint" style="margin:6px 0 0">Ogni Rinascita rende i nemici più forti (ora <b>+${Math.round((ringMul(state) - 1) * 100)}%</b> di vita e attacco; +${Math.round(RING_STEP * 100)}% per ogni giro).</p></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Rinascere</h4>
      <p class="muted small">Al livello massimo (<b>${levelCapOf(state.player)}</b>) puoi ricominciare da zero ottenendo <b>Stelle</b>: bonus permanenti che valgono in ogni giro. Il viaggio riparte con nemici più duri, ma il <b>livello massimo sale di ${CAP_PER_ASCENSION}</b> a ogni Rinascita (fino a ${CAP_MAX}) e arrivano nuovi stadi di equipaggiamento.</p>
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

// Finestra celebrativa mostrata subito dopo la Rinascita
export function ascensionModalHtml(state, stars) {
  const n = ascCount(state); const t = ascTier(n);
  return `<div class="asc-celebrate" style="--ac:${t.color}"><img src="${ascImage(n)}" alt=""><h3>Ascesa ${roman(n)}</h3><p class="asc-name">${esc(t.name)}</p>
    <p class="muted">Hai ottenuto <b>${fmtNum(stars)} Stelle</b> e il tuo eroe porta il segno dell’Ascesa: nessuno ti scambierà per un principiante.</p>
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Ricomincia il viaggio</button></div>`;
}
