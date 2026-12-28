// Schermata Miniera (scheda della Forgia): estrazione, potenziamento, fusione delle pietre
import { STONES, STONE_MAP, GRADE_NAMES, GRADES, MINE_UNLOCK_LEVEL, MINE_MAX, MINE, fuseChance } from '../../data/mine.js';
import { mineStatus, mineUnlocked, upgradeInfo, stockList, fuseInfo, totalStones } from '../../systems/mine.js';
import { fmtNum, fmtDuration } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon, gemIcon } from '../icons.js';
import { goldChip, matChip, stoneChip } from '../components.js';
const MINERAL = { id: 'minerale', name: 'Minerale grezzo' };
export function mineScreen(state) {
  const m = state.mine;
  if (!mineUnlocked(state)) return `<section class="card lockcard mine-lock">${icon('gem')}<h3>Miniera</h3><p class="muted">Si sblocca al livello ${MINE_UNLOCK_LEVEL}. Estrae pietre preziose anche mentre sei via: le fondi, le potenzi e le incastoni nell’equipaggiamento per diventare più forte. Dalla sua apertura i boss si fanno più duri.</p></section>`;
  const st = mineStatus(state); const up = upgradeInfo(state); const hoursLeft = st.full ? 0 : (st.cap - st.hours) * 3600000 / (state.settings.timeScale || 1);
  const focus = ['casuale', ...STONES.map((s) => s.id)].map((id) => id === 'casuale'
    ? `<button type="button" class="ochip ${m.focus === 'casuale' ? 'on' : ''}" data-act="mine-focus" data-id="casuale">Casuale</button>`
    : `<button type="button" class="ochip gem-chip ${m.focus === id ? 'on' : ''}" data-act="mine-focus" data-id="${id}" data-tip-title="${esc(STONE_MAP[id].name)}" data-tip="${esc(STONE_MAP[id].text(1).replace(/\+[\d,]+/, 'Aumenta'))}\nEstrai soprattutto questa pietra (${Math.round(MINE.focusShare * 100)}%).">${gemIcon(STONE_MAP[id], 4, 20)} ${esc(STONE_MAP[id].name)}</button>`).join('');
  const stacks = stockList(state);
  const rows = stacks.map((s) => { const sp = STONE_MAP[s.id]; const fi = fuseInfo(state, s.id, s.g); const top = s.g >= GRADES;
    return `<div class="stone-row">${gemIcon(sp, s.g, 34)}<div class="stone-main"><b>${esc(sp.name)} · ${GRADE_NAMES[s.g - 1]} (${s.g}) <em>×${s.n}</em></b><small>${esc(sp.text(s.g))}</small>
      ${top ? '<small class="muted">Grado massimo</small>' : `<small class="muted">3 → 1 grado ${s.g + 1} · successo <b>${Math.round(fi.chance * 100)}%</b> · ${fmtNum(fi.cost)} oro · se fallisci perdi le 3 pietre</small>`}</div>
      ${top ? '' : `<div class="stone-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="stone-fuse" data-t="${s.id}" data-g="${s.g}" ${fi.ok ? '' : 'disabled'}>Fondi</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="stone-fuse-all" data-t="${s.id}" data-g="${s.g}" ${fi.ok ? '' : 'disabled'}>Tutte</button></div>`}</div>`; }).join('');
  return `<section class="card mine-head"><div class="mine-title"><span class="mine-ico">${icon('gem')}</span><div><h3>Miniera · livello ${m.level}/${MINE_MAX}</h3><small class="muted">${st.perHour} pietre e ${st.mineralPerHour} minerale all’ora · accumula fino a ${st.cap.toLocaleString('it-IT', { maximumFractionDigits: 1 })} ore</small></div></div>
      <div class="bar"><i style="width:${Math.min(100, (st.hours / st.cap) * 100).toFixed(1)}%" data-role="mine-bar"></i></div>
      <div class="slot-bottom"><span class="time">${st.full ? 'Piena: ritira!' : `Piena tra ${fmtDuration(hoursLeft)}`}</span><span class="muted small">${fmtNum(st.stones)} pietre · ${fmtNum(st.mineral)} minerale</span></div>
      <button type="button" class="btn btn-primary btn-block" data-act="mine-collect" ${st.stones || st.mineral ? '' : 'disabled'}>${icon('gem')} Ritira ${fmtNum(st.stones)} pietre</button></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Su quale pietra punti?</h4><div class="chips-row">${focus}</div><p class="hint">Il ${Math.round(MINE.focusShare * 100)}% delle pietre sarà del tipo scelto, le altre casuali. Salendo di livello la miniera produce anche pietre di grado più alto.</p></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Potenzia la miniera</h4>
      ${up.max ? '<p class="muted">La miniera è al livello massimo.</p>' : `<p class="muted small">Livello ${up.to}: più pietre all’ora, più ore accumulabili, più pietre di grado alto e più successo nelle fusioni.</p>
        <div class="matrow">${goldChip(state.player.gold, up.gold)}${matChip(MINERAL, m.mineral, up.mineral)}</div>
        <button type="button" class="btn btn-primary btn-block" data-act="mine-up" ${up.ok ? '' : 'disabled'}>${icon('forge')} Potenzia al livello ${up.to}</button>`}</section>
    <h2 class="section-title">Pietre <span class="count">${fmtNum(totalStones(state))}</span></h2>
    <p class="hint" style="margin:0 2px 8px">Fondi 3 pietre uguali in una di grado superiore. Se la fusione fallisce <b>le 3 pietre si perdono</b>: più la miniera è alta, più è probabile che riesca. Le incastoni negli oggetti (tocca un oggetto → Incavi).</p>
    <section class="card">${rows || '<p class="muted center">Nessuna pietra: ritira la produzione della miniera.</p>'}</section>`;
}
