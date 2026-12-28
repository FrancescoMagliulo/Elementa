// Schermata Miniera (scheda della Forgia): scavi a tempo, filone passivo, potenziamento e fusione delle pietre
import { STONES, STONE_MAP, GRADE_NAMES, GRADES, MINE_UNLOCK_LEVEL, MINE_MAX, MINE, PASSIVE_SHARE, DIG_DEPTHS, DIG_DURATIONS, DIG_DEPTH_MAP, DIG_DUR_MAP, digSlots, DIG_SLOT_LEVELS, DIG_FOCUS } from '../../data/mine.js';
import { mineStatus, mineUnlocked, upgradeInfo, stockList, fuseInfo, totalStones, digStatus, digPreview, digSlotCount, depthUnlocked, readyDigs } from '../../systems/mine.js';
import { fmtNum, fmtDuration } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, gemIcon } from '../icons.js';
import { goldChip, matChip } from '../components.js';
const MINERAL = { id: 'minerale', name: 'Minerale grezzo' };
const hdr = (state) => `<div class="mine-banner" style="background-image:linear-gradient(rgba(10,8,16,.15),rgba(10,8,16,.88)),url(assets/mine/mine.webp)"><h2>Miniera</h2><small>${mineUnlocked(state) ? `Livello ${state.mine.level} di ${MINE_MAX}` : `Si sblocca al livello ${MINE_UNLOCK_LEVEL}`}</small></div>`;
const stoneChips = (sel, act) => ['casuale', ...STONES.map((s) => s.id)].map((id) => id === 'casuale'
  ? `<button type="button" class="ochip ${sel === 'casuale' ? 'on' : ''}" data-act="${act}" data-id="casuale">Casuale</button>`
  : `<button type="button" class="ochip gem-chip ${sel === id ? 'on' : ''}" data-act="${act}" data-id="${id}" data-tip-title="${esc(STONE_MAP[id].name)}" data-tip="${esc(STONE_MAP[id].text(4))} a grado 4">${gemIcon(STONE_MAP[id], 4, 22)} ${esc(STONE_MAP[id].name)}</button>`).join('');
function digSlotHtml(state, dig, idx, now) {
  const depth = DIG_DEPTH_MAP[dig.depth]; const st = digStatus(dig, now); const sp = STONE_MAP[dig.stone];
  return `<div class="dig run ${st.ready ? 'ready' : ''}" data-dig="${dig.id}" data-ready="${st.ready ? 1 : 0}">
    <img class="dig-ico" src="assets/mine/${depth.img}.webp" alt="" onerror="this.remove()">
    <div class="dig-main"><b>${esc(depth.name)}</b><small>${esc(DIG_DUR_MAP[dig.durId].name)} · ${sp ? `punta su ${esc(sp.name)}` : 'pietre casuali'}</small>
      <div class="bar"><i data-role="dig-bar" style="width:${(st.pct * 100).toFixed(1)}%"></i></div>
      <span class="time" data-role="dig-time">${st.ready ? 'Scavo finito!' : `Finisce tra ${fmtDuration(st.remaining)}`}</span></div>
    <div class="dig-btns">${st.ready ? `<button type="button" class="btn btn-primary btn-sm" data-act="dig-collect" data-id="${dig.id}">${icon('gem')} Ritira</button>`
      : `<button type="button" class="btn btn-ghost btn-sm" data-act="dig-cancel" data-id="${dig.id}">Annulla</button>`}</div></div>`;
}
function digPanel(state) {
  const sel = ui.digSel; const m = state.mine; const slots = digSlotCount(state); const used = (m.digs || []).length; const free = slots - used;
  if (!depthUnlocked(state, DIG_DEPTH_MAP[sel.depth])) sel.depth = 'sup';
  const depths = DIG_DEPTHS.map((d) => { const lock = !depthUnlocked(state, d);
    return `<button type="button" class="depth ${sel.depth === d.id ? 'on' : ''} ${lock ? 'locked' : ''}" data-act="dig-sel" data-k="depth" data-id="${d.id}" ${lock ? 'disabled' : ''}>
      <img src="assets/mine/${d.img}.webp" alt="" onerror="this.remove()"><b>${esc(d.name.replace('Vena ', ''))}</b><small>${lock ? `${icon('lock')} liv. ${d.unlock}` : esc(d.desc)}</small></button>`; }).join('');
  const durs = DIG_DURATIONS.map((d) => `<button type="button" class="ochip ${sel.dur === d.id ? 'on' : ''}" data-act="dig-sel" data-k="dur" data-id="${d.id}">${esc(d.name)} · ${d.mins >= 60 ? `${d.mins / 60} h` : `${d.mins} min`}</button>`).join('');
  const pv = digPreview(state, sel.depth, sel.dur); const stoneName = sel.stone === 'casuale' ? 'pietre casuali' : STONE_MAP[sel.stone].name;
  return `<section class="card digs"><h4 class="sub" style="margin-top:0">Scavi · ${used}/${slots} in corso</h4>
    <p class="muted small">Scegli la vena, la pietra e la durata: gli scavi lunghi rendono di più. Vanno avanti anche quando sei via. Altri slot si aprono al livello ${DIG_SLOT_LEVELS[1]} e ${DIG_SLOT_LEVELS[2]} della miniera.</p>
    ${(m.digs || []).map((d, i) => digSlotHtml(state, d, i, Date.now())).join('')}
    ${free > 0 ? `<div class="dig new"><h5>Nuovo scavo</h5><div class="depths">${depths}</div>
        <div class="chips-row" style="margin:8px 0">${durs}</div>
        <div class="chips-row">${stoneChips(sel.stone, 'dig-stone')}</div>
        <div class="dig-pv"><span><b>${fmtNum(pv.stones)}</b> pietre · grado <b>${pv.gradeLo}</b>${pv.gradeHi > pv.gradeLo ? `-${pv.gradeHi}` : ''}</span><span><b>${fmtNum(pv.mineral)}</b> minerale</span><span>${Math.round(DIG_FOCUS * 100)}% ${esc(stoneName)}</span></div>
        <small class="muted">Ogni pietra ha il ${Math.round(pv.upChance * 100)}% di salire di grado (fino a 2 volte).</small>
        <button type="button" class="btn btn-primary btn-block" data-act="dig-start" ${pv.ok ? '' : 'disabled'}>${icon('forge')} Avvia lo scavo · ${fmtNum(pv.gold)} oro</button></div>`
      : `<p class="hint">Tutti gli slot sono occupati: ritira uno scavo finito per iniziarne un altro.</p>`}
    ${readyDigs(state) > 1 ? `<button type="button" class="btn btn-ghost btn-block" data-act="dig-collect-all">Ritira tutti gli scavi finiti (${readyDigs(state)})</button>` : ''}</section>`;
}
export function mineScreen(state) {
  const m = state.mine;
  if (!mineUnlocked(state)) return `${hdr(state)}<section class="card lockcard mine-lock">${icon('gem')}<h3>Miniera</h3><p class="muted">Si sblocca al livello ${MINE_UNLOCK_LEVEL}. Scavi a tempo, pietre preziose da fondere e incastonare nell’equipaggiamento: più forte sei, più duri diventano i boss.</p></section>`;
  const st = mineStatus(state); const up = upgradeInfo(state); const hoursLeft = st.full ? 0 : (st.cap - st.hours) * 3600000 / (state.settings.timeScale || 1);
  const stacks = stockList(state);
  const rows = stacks.map((s) => { const sp = STONE_MAP[s.id]; const fi = fuseInfo(state, s.id, s.g); const top = s.g >= GRADES;
    return `<div class="stone-row">${gemIcon(sp, s.g, 38)}<div class="stone-main"><b>${esc(sp.name)} · ${GRADE_NAMES[s.g - 1]} (${s.g}) <em>×${s.n}</em></b><small>${esc(sp.text(s.g))}</small>
      ${top ? '<small class="muted">Grado massimo</small>' : `<small class="muted">3 → 1 grado ${s.g + 1} · successo <b>${Math.round(fi.chance * 100)}%</b> · ${fmtNum(fi.cost)} oro · se fallisci perdi le 3 pietre</small>`}</div>
      ${top ? '' : `<div class="stone-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="stone-fuse" data-t="${s.id}" data-g="${s.g}" ${fi.ok ? '' : 'disabled'}>Fondi</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="stone-fuse-all" data-t="${s.id}" data-g="${s.g}" ${fi.ok ? '' : 'disabled'}>Tutte</button></div>`}</div>`; }).join('');
  return `${hdr(state)}${digPanel(state)}
    <section class="card mine-head"><div class="mine-title"><span class="mine-ico">${icon('gem')}</span><div><h3>Filone passivo</h3><small class="muted">${st.perHour} pietre e ${st.mineralPerHour} minerale all’ora (${Math.round(PASSIVE_SHARE * 100)}% della miniera) · fino a ${st.cap.toLocaleString('it-IT', { maximumFractionDigits: 1 })} ore</small></div></div>
      <div class="bar"><i style="width:${Math.min(100, (st.hours / st.cap) * 100).toFixed(1)}%" data-role="mine-bar"></i></div>
      <div class="slot-bottom"><span class="time">${st.full ? 'Pieno: ritira!' : `Pieno tra ${fmtDuration(hoursLeft)}`}</span><span class="muted small">${fmtNum(st.stones)} pietre · ${fmtNum(st.mineral)} minerale</span></div>
      <div class="chips-row" style="margin:8px 0">${stoneChips(m.focus, 'mine-focus')}</div>
      <button type="button" class="btn btn-primary btn-block" data-act="mine-collect" ${st.stones || st.mineral ? '' : 'disabled'}>${icon('gem')} Ritira ${fmtNum(st.stones)} pietre</button></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Potenzia la miniera · livello ${m.level}/${MINE_MAX}</h4>
      ${up.max ? '<p class="muted">La miniera è al livello massimo.</p>' : `<p class="muted small">Livello ${up.to}: più pietre, più successo nelle fusioni, più slot di scavo (livelli ${DIG_SLOT_LEVELS[1]} e ${DIG_SLOT_LEVELS[2]}) e nuove vene (profonda al ${DIG_DEPTHS[1].unlock}, abissale al ${DIG_DEPTHS[2].unlock}).</p>
        <div class="matrow">${goldChip(state.player.gold, up.gold)}${matChip(MINERAL, m.mineral, up.mineral)}</div>
        <button type="button" class="btn btn-primary btn-block" data-act="mine-up" ${up.ok ? '' : 'disabled'}>${icon('forge')} Potenzia al livello ${up.to}</button>`}</section>
    <h2 class="section-title">Pietre <span class="count">${fmtNum(totalStones(state))}</span></h2>
    <p class="hint" style="margin:0 2px 8px">Fondi 3 pietre uguali in una di grado superiore. Se la fusione fallisce <b>le 3 pietre si perdono</b>: più la miniera è alta, più è probabile che riesca. Le incastoni negli oggetti (tocca un oggetto → Incavi).</p>
    <section class="card">${rows || '<p class="muted center">Nessuna pietra: avvia uno scavo o ritira il filone.</p>'}</section>`;
}
