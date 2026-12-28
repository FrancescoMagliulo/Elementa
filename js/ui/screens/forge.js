// Schermata Forgia: forgiatura a timer, potenzia e riforgia, fusione ibrida, smantellamento
import { slotsFor, SLOT_MAP, RARITY_MAP, STAT_LABEL } from '../../data/items.js';
import { ZONES, ZONE_MAP } from '../../data/missions.js';
import { hasShield } from '../../data/gear.js';
import { PLUS_BONUS } from '../../systems/stats.js';
import * as F from '../../systems/forge.js';
import { fmtNum, fmtStat, fmtDuration } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon } from '../icons.js';
import { itemTile, itemTitle, affixText, elementTag, matChip, goldChip, allMatChips, traitBlock, fmtItemStat } from '../components.js';
import { itemImage } from '../itemart.js';
import { mineScreen } from './mine.js';
import { mineUnlocked } from '../../systems/mine.js';
const costChips = (state, c) => `${goldChip(state.player.gold, c.gold)}${matChip(c.mat, state.player.materials[c.mat.id] || 0, c.matN)}`;
const slotList = (state) => slotsFor(hasShield(state.player.subclass));
function craftCard(state) {
  const st = F.craftStatus(state); const p = state.player;
  if (st) {
    const zone = ZONE_MAP[st.job.zone];
    return `<section class="card craft job" data-ready="${st.ready ? 1 : 0}">
      <div class="job-head"><span class="job-ico">${slotIcon(st.job.slot)}</span><div><b>Forgiando: ${SLOT_MAP[st.job.slot].name}</b><small>${esc(zone.name)} · Raro o migliore</small></div></div>
      <div class="bar"><i data-role="forge-bar" style="width:${(st.pct * 100).toFixed(1)}%"></i></div>
      <div class="slot-bottom"><span class="time" data-role="forge-time">${st.ready ? 'Pronto!' : `Pronto tra ${fmtDuration(st.remaining)}`}</span>
        <button type="button" class="btn btn-primary btn-sm" data-act="forge-collect" ${st.ready ? '' : 'disabled'}>Ritira</button></div></section>`;
  }
  const slots = slotList(state); if (!slots.some((s) => s.id === ui.craft.slot)) ui.craft.slot = 'arma';
  const c = ui.craft; const zone = ZONE_MAP[c.zone] || ZONES[0]; const cost = F.craftCost(state, zone);
  const locked = p.level < zone.minLv; const can = !locked && F.canPay(state, cost) && state.bag.length < 40;
  const zchips = ZONES.map((z) => `<button type="button" class="zone-chip sm ${z.id === zone.id ? 'selected' : ''} ${p.level < z.minLv ? 'locked' : ''}" data-act="craft-zone" data-zone="${z.id}">${p.level < z.minLv ? icon('lock') : ''}<span>${z.id}</span></button>`).join('');
  const schips = slots.map((s) => `<button type="button" class="chip-btn ${c.slot === s.id ? 'selected' : ''}" data-act="craft-slot" data-slot="${s.id}" aria-label="${s.name}">${slotIcon(s.id)}</button>`).join('');
  return `<section class="card craft"><p class="muted small">Crea un oggetto del tipo scelto, <b>Raro o migliore</b>, con il livello della zona (arma, armatura e scudo sono della tua sottoclasse). Richiede ${F.CRAFT_MINS} minuti.</p>
    <h4 class="sub">Zona dei materiali</h4><div class="zone-chips">${zchips}</div>
    <h4 class="sub">Tipo di oggetto · ${SLOT_MAP[c.slot].name}</h4><div class="filter-row wrapf">${schips}</div>
    <div class="matrow" style="margin-top:10px">${costChips(state, cost)}</div>
    ${locked ? `<p class="warn small">${icon('lock')} Raggiungi il livello ${zone.minLv}.</p>` : ''}
    <button type="button" class="btn btn-primary btn-block" data-act="craft-start" ${can ? '' : 'disabled'}>${icon('forge')} Avvia la forgiatura</button></section>`;
}
function fuseCard(state) {
  const f = ui.fuse; const slots = slotList(state); if (!slots.some((s) => s.id === f.slot)) f.slot = 'arma';
  const sel = f.sel.map((id) => state.bag.find((i) => i.id === id)).filter(Boolean); f.sel = sel.map((i) => i.id);
  const first = sel[0];
  const cands = state.bag.filter((i) => i.slot === f.slot && !i.locked && (!first || (i.sub || null) === (first.sub || null))).sort((a, b) => RARITY_MAP[b.rarity].index - RARITY_MAP[a.rarity].index || b.ilvl - a.ilvl);
  const schips = slots.map((s) => `<button type="button" class="chip-btn ${f.slot === s.id ? 'selected' : ''}" data-act="fuse-slot" data-slot="${s.id}" aria-label="${s.name}">${slotIcon(s.id)}</button>`).join('');
  const info = F.fusionInfo(state, sel); const elems = [...new Set(sel.flatMap(F.elementsOf))];
  return `<section class="card fuse"><p class="muted small">Fondi <b>3 oggetti dello stesso tipo</b> (e stessa sottoclasse) con almeno 2 elementi diversi: ottieni un oggetto <b>ibrido</b> di rarità superiore, che eredita 2 affissi e ha danno elementale doppio.</p>
    <div class="filter-row wrapf">${schips}</div>
    ${cands.length ? `<div class="grid">${cands.map((i) => itemTile(i, 'fuse-toggle', f.sel.includes(i.id) ? 'sel' : '')).join('')}</div>` : `<p class="muted small">Nessun oggetto di questo tipo nello zaino.</p>`}
    <div class="fuse-sum"><span>Scelti <b>${sel.length}/3</b></span>${elems.length ? `<span class="fuse-els">${elems.map((e) => `<i class="el-${e}">${elementIcon(e)}</i>`).join('')}</span>` : ''}
      ${sel.length === 3 && info.outRarity ? `<span class="chip r-${info.outRarity}">${RARITY_MAP[info.outRarity].name}</span>` : ''}</div>
    ${info.cost ? `<div class="matrow">${costChips(state, info.cost)}</div>` : ''}
    ${!info.ok && info.reason ? `<p class="hint">${esc(info.reason)}</p>` : ''}
    <button type="button" class="btn btn-primary btn-block" data-act="fuse-go" ${info.ok ? '' : 'disabled'}>✦ Fondi in un oggetto ibrido</button></section>`;
}
export function dismantleList(state, maxIdx) { return state.bag.filter((i) => !i.locked && RARITY_MAP[i.rarity].index <= maxIdx); }
function dismantleCard(state) {
  const rows = [{ idx: 0, label: 'Comuni' }, { idx: 1, label: 'Comuni e Non comuni' }, { idx: 2, label: 'Fino ai Rari' }].map((o) => {
    const list = dismantleList(state, o.idx); const g = {};
    for (const i of list) { const y = F.dismantleYield(i); g[y.mat.id] = (g[y.mat.id] || 0) + y.n; }
    const txt = Object.entries(g).map(([id, n]) => `+${fmtNum(n)} ${ZONES.find((z) => z.material.id === id).material.name}`).join(' · ') || '—';
    return `<button type="button" class="row-item" data-act="dismantle-bulk" data-max="${o.idx}" ${list.length ? '' : 'disabled'}>
      <span class="row-main"><b>${o.label}</b><small>${list.length} oggetti · ${esc(txt)}</small></span><span class="btn btn-ghost btn-sm">Smantella</span></button>`;
  }).join('');
  return `<section class="card"><p class="muted small">Trasforma gli oggetti che non ti servono in <b>materiali</b> (più rari = più materiali). Gli oggetti bloccati e quelli equipaggiati sono al sicuro.</p>${rows}</section>`;
}
export function forgeScreen(state) {
  const seg = `<div class="segm two"><button type="button" class="${ui.fTab !== 'mine' ? 'on' : ''}" data-act="ftab" data-id="forge">${icon('forge')} Forgia</button><button type="button" class="${ui.fTab === 'mine' ? 'on' : ''}" data-act="ftab" data-id="mine">${icon(mineUnlocked(state) ? 'gem' : 'lock')} Miniera</button></div>`;
  return seg + (ui.fTab === 'mine' ? mineScreen(state) : forgeMain(state));
}
function forgeMain(state) {
  const p = state.player; const st = F.craftStatus(state);
  const worn = [...Object.values(state.equipped), ...Object.values(state.team.gear || {}).flatMap((g) => Object.values(g))].filter(Boolean);
  const all = [...worn, ...[...state.bag].sort((a, b) => RARITY_MAP[b.rarity].index - RARITY_MAP[a.rarity].index || b.ilvl - a.ilvl)];
  return `<h2 class="section-title">Forgia</h2>
    <section class="card forge-res"><div class="matrow">${goldChip(p.gold)}${allMatChips(state)}</div></section>
    <h2 class="section-title">Forgiatura ${st ? '<span class="count">in corso</span>' : ''}</h2>${craftCard(state)}
    <h2 class="section-title">Potenzia e riforgia <span class="count">${all.length}</span></h2>
    <p class="hint" style="margin:0 2px 8px">Tocca un oggetto per potenziarlo (+1…+10) o riforgiare un affisso. Gli equipaggiati hanno il bordo luminoso.</p>
    ${all.length ? `<div class="grid">${all.map((i) => itemTile(i, 'forge-item', worn.includes(i) ? 'eqd' : '')).join('')}</div>` : '<p class="muted">Non hai ancora oggetti.</p>'}
    <h2 class="section-title">Fusione ibrida</h2>${fuseCard(state)}
    <h2 class="section-title">Smantella</h2>${dismantleCard(state)}`;
}
export function forgeItemModalHtml(state, id, msg = '') {
  const f = F.findAny(state, id); if (!f) return '<p class="muted">Oggetto non trovato.</p>';
  const item = f.item; const plus = item.plus || 0; const r = RARITY_MAP[item.rarity]; const src = itemImage(item);
  const up = F.upgradeCost(state, item); const chance = F.upgradeChance(plus); const maxed = plus >= F.MAX_PLUS; const can = !maxed && F.canPay(state, up);
  const statRows = Object.entries(item.stats).map(([k, v]) => {
    const now = v * (1 + PLUS_BONUS * plus); const nxt = v * (1 + PLUS_BONUS * (plus + 1));
    return `<li><span>${STAT_LABEL[k]}</span><b>${fmtItemStat(k, now)}${maxed ? '' : ` <em class="gain">â†’ ${fmtItemStat(k, nxt)}</em>`}</b></li>`;
  }).join('');
  const rc = F.rerollCost(state, item);
  const affixRows = item.affixes.map((a, i) => `<li class="aff ${a.unique ? 'unique' : ''}"><span>${a.unique ? `<em>${esc(a.name)}</em> ` : ''}${esc(affixText(a))}${a.hybrid ? ' <small class="muted">(ibrido)</small>' : ''}</span>
      <button type="button" class="btn btn-ghost btn-sm" data-act="forge-reroll" data-id="${item.id}" data-i="${i}" ${a.unique || a.hybrid || !F.canPay(state, rc) ? 'disabled' : ''}>Riforgia</button></li>`).join('');
  const inBag = f.where === 'bag'; const y = F.dismantleYield(item);
  return `<div class="item-head r-${item.rarity}"><div class="item-ico ${src ? 'is-art' : ''}">${src ? `<img class="art-img" src="${src}" alt="" onerror="this.style.display='none'">` : slotIcon(item.slot)}</div>
      <div><h3 class="item-name">${esc(itemTitle(item))}</h3><div class="muted">${r.name} · ${SLOT_MAP[item.slot].name} · Liv. ${item.ilvl}${f.where === 'equipped' ? ' · equipaggiato' : ''}</div>${elementTag(state, item)}</div></div>
    ${traitBlock(item)}
    ${msg ? `<div class="forge-msg ${msg.startsWith('✔') ? 'ok' : 'ko'}">${esc(msg)}</div>` : ''}
    <h4 class="sub">Potenziamento · +${plus} / +${F.MAX_PLUS}</h4>
    <div class="plusbar">${Array.from({ length: F.MAX_PLUS }, (_, i) => `<i class="${i < plus ? 'on' : ''}"></i>`).join('')}</div>
    <ul class="stat-list">${statRows}</ul>
    ${maxed ? '<p class="muted center">Potenziamento al massimo.</p>' : `<div class="up-info"><span>Successo <b class="${chance >= 0.75 ? 'good' : chance >= 0.55 ? 'okc' : 'bad'}">${Math.round(chance * 100)}%</b></span>${plus >= 6 ? `<span class="warn small">Se fallisci scendi a +${plus - 1}</span>` : '<span class="muted small">Non può fallire</span>'}</div>
      <div class="matrow">${costChips(state, up)}</div>
      <button type="button" class="btn btn-primary btn-block" data-act="forge-upgrade" data-id="${item.id}" ${can ? '' : 'disabled'}>${icon('forge')} Potenzia a +${plus + 1}</button>`}
    <h4 class="sub">Riforgia un affisso</h4>
    ${item.affixes.length ? `<ul class="affix-list rr">${affixRows}</ul><div class="matrow">${costChips(state, rc)}</div><p class="hint">Sostituisce l’affisso scelto con uno nuovo a caso. Ogni riforgiatura costa di più. Gli affissi unici e quelli ibridi non si possono riforgiare.</p>`
      : '<p class="muted small">Questo oggetto non ha affissi: gli oggetti Non comuni o migliori ne hanno.</p>'}
    ${inBag ? `<button type="button" class="btn btn-ghost btn-block" data-act="dismantle-one" data-id="${item.id}" ${item.locked ? 'disabled' : ''}>Smantella · +${fmtNum(y.n)} ${esc(y.mat.name)}</button>` : ''}`;
}
