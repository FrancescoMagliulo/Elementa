// Imprese permanenti e obiettivi giornalieri
import { ACHIEVEMENTS, ACH_REWARD, DAILY_REWARD, DAILY_BONUS } from '../../data/achievements.js';
import { ensureDaily, dailyProgress, dailyDone, achStatus } from '../../systems/feats.js';
import { fmtNum } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
const pctTxt = (x) => `${Math.round(x * 100)}% di un livello`;
export function featsScreen(state) {
  const d = ensureDaily(state); const lv = state.player.level; const rw = DAILY_REWARD(lv); const bonus = DAILY_BONUS(lv);
  const allClaimed = d.tasks.every((t) => t.claimed);
  const tasks = d.tasks.map((t, i) => { const pr = dailyProgress(state, t); const done = dailyDone(state, t);
    return `<div class="task ${t.claimed ? 'claimed' : ''}"><div class="task-main"><b>${esc(t.text)}</b>
      <div class="bar"><i style="width:${(100 * pr) / t.n}%"></i></div><small>${pr}/${t.n} · ${fmtNum(rw.gold)} oro + ${pctTxt(rw.xp)}</small></div>
      ${t.claimed ? `<span class="done-mark">${icon('check')}</span>` : `<button type="button" class="btn btn-primary btn-sm" data-act="claim-daily" data-i="${i}" ${done ? '' : 'disabled'}>Riscuoti</button>`}</div>`; }).join('');
  const ach = ACHIEVEMENTS.map((a) => { const s = achStatus(state, a); const show = a.show || ((v) => fmtNum(v));
    const dots = a.tiers.map((_, i) => `<i class="${i < s.claimed ? 'on' : ''}"></i>`).join('');
    const rwd = s.done ? null : ACH_REWARD[s.claimed];
    return `<div class="ach ${s.done ? 'done' : ''} ${s.claimable ? 'ready' : ''}"><div class="ach-head"><span class="ach-ico">${icon('trophy')}</span><div class="ach-main"><b>${esc(a.name)}</b><small>${esc(a.text)}</small></div><span class="tier-dots">${dots}</span></div>
      ${s.done ? '<small class="muted">Completata: tutti e 3 i gradi riscossi.</small>' : `<div class="bar"><i style="width:${s.pct * 100}%"></i></div>
      <div class="ach-foot"><small>${show(Math.min(s.value, s.target))} / ${show(s.target)}${rwd ? ` · ${fmtNum(rwd.gold)} oro + ${pctTxt(rwd.xp)}` : ''}</small>
        <button type="button" class="btn btn-primary btn-sm" data-act="claim-ach" data-id="${a.id}" ${s.claimable ? '' : 'disabled'}>Riscuoti</button></div>`}</div>`; }).join('');
  return `<h2 class="section-title">Obiettivi di oggi</h2><section class="card daily">${tasks}
    <div class="task bonus ${d.bonusClaimed ? 'claimed' : ''}"><div class="task-main"><b>Bonus: completa tutti e 3</b><small>${fmtNum(bonus.gold)} oro + ${pctTxt(bonus.xp)}</small></div>
      ${d.bonusClaimed ? `<span class="done-mark">${icon('check')}</span>` : `<button type="button" class="btn btn-primary btn-sm" data-act="claim-daily-bonus" ${allClaimed ? '' : 'disabled'}>Riscuoti</button>`}</div>
    <p class="hint">Gli obiettivi cambiano ogni giorno.</p></section>
  <h2 class="section-title">Imprese <span class="count">${ACHIEVEMENTS.filter((a) => achStatus(state, a).done).length}/${ACHIEVEMENTS.length}</span></h2>
  <p class="hint" style="margin:0 2px 8px">Ogni impresa ha 3 gradi con ricompense crescenti.</p>${ach}`;
}
