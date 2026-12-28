// Grande Archivio: capitoli di collezione con bonus a gradini
import { chapters, chapterStats, overallPct, OVERALL, overallText, ARCHIVE_LEVEL, stepXp, STEP } from '../../systems/archive.js';
import { fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
const ent = (e, found) => `<div class="ent ${found ? 'found' : ''} ${e.face ? 'face' : ''}" ${found ? '' : 'data-tip-title="Non ancora scoperto" data-tip="Trovalo, sconfiggilo o ottienilo per sbloccare questa pagina."'}>
  <div class="ent-img"><img src="${e.img}" alt="" loading="lazy" draggable="false" onerror="this.remove()">${found ? '' : '<span class="q">?</span>'}</div>
  <b>${found ? esc(e.name) : '???'}</b><small>${found ? esc(e.sub) : '&nbsp;'}</small></div>`;
function chapterView(state, ch) {
  const st = chapterStats(state, ch); const found = state.archive.found;
  const steps = Array.from({ length: 10 }, (_, i) => { const n = i + 1; const open = st.steps >= n; const got = st.claimed >= n;
    return `<div class="step ${open ? 'open' : ''} ${got ? 'got' : ''}"><b>${n * STEP}%</b><small>${open ? (got ? '✔ riscosso' : `+${fmtNum(stepXp(state, n))} XP`) : 'bloccato'}</small></div>`; }).join('');
  return `<button type="button" class="back-btn" data-act="arch-back">${icon('back')} Tutti i capitoli</button>
    <h2 class="section-title">${esc(ch.name)} <span class="count">${st.found}/${st.total} · ${st.pct}%</span></h2>
    <div class="bar chbar"><i style="width:${st.pct}%"></i></div>
    <p class="hint">Bonus permanente a ogni 10%: <b>${esc(ch.perText)}</b> (fino a 10 volte), più esperienza da riscuotere a ogni gradino.</p>
    <div class="steps">${steps}</div>
    ${st.steps > st.claimed ? `<button type="button" class="btn btn-primary btn-block" data-act="arch-claim" data-id="${ch.id}">Riscuoti il gradino ${st.claimed + 1} · +${fmtNum(stepXp(state, st.claimed + 1))} XP</button>` : ''}
    <div class="ent-grid">${ch.entries.map((e) => ent(e, !!found[e.key])).join('')}</div>`;
}
export function archiveScreen(state) {
  if (state.player.level < ARCHIVE_LEVEL) return `<section class="card lockcard">${icon('book')}<h3>Grande Archivio</h3><p class="muted">Si sblocca al livello ${ARCHIVE_LEVEL}. Raccoglierai equipaggiamento, nemici, cavalcature, compagni e aspetti: più ne trovi, più bonus e esperienza ricevi.</p></section>`;
  const chs = chapters(); const open = ui.arch && chs.find((c) => c.id === ui.arch);
  if (open) return chapterView(state, open);
  const op = overallPct(state);
  const miles = OVERALL.map((o) => `<div class="mile ${op >= o.pct ? 'on' : ''}"><b>${o.pct}%</b><small>${esc(overallText(o.mods))}</small></div>`).join('');
  const cards = chs.map((ch) => { const st = chapterStats(state, ch); const ready = st.steps - st.claimed;
    return `<button type="button" class="chap" data-act="arch-open" data-id="${ch.id}"><span class="chap-ico">${icon(ch.icon)}</span>
      <div class="chap-main"><b>${esc(ch.name)}</b><div class="bar"><i style="width:${st.pct}%"></i></div><small>${st.found}/${st.total} · ${st.pct}% · gradini ${st.steps}/10 · ${esc(ch.perText)} a gradino</small></div>
      ${ready > 0 ? `<i class="badge pts">${ready}</i>` : ''}</button>`; }).join('');
  return `<section class="card arch-head"><div class="arch-pct"><b>${op}%</b><span>Archivio completato</span></div><div class="bar"><i style="width:${op}%"></i></div>
    <div class="miles">${miles}</div><p class="hint">Ogni capitolo dà un bonus permanente per ogni 10% completato e esperienza da riscuotere. I bonus restano anche dopo la Rinascita.</p></section>
    <h2 class="section-title">Capitoli</h2>${cards}`;
}
