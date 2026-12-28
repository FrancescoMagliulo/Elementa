// Scheda Cavalcatura (nella schermata Eroe): livello, esperienza, bonus, abilità di battaglia, nutrimento, uova
import { MOUNTS, EGG_LEVEL, HATCH_MIN, MOUNT_MAX, STAGE_AT, mountStage, mountXpNeed, mountBonusLines, mountSkillText, SKILL_AT, MOUNT_XP_SHARE, NEW_EGG, NEW_EGG_MIN_LEVEL, nextStageAt, feedCost } from '../../data/mounts.js';
import { ELEMENTS } from '../../data/elements.js';
import { mountImage } from '../../data/art.js';
import { canClaimFirstEgg, hatchStatus, feedInfo, newEggInfo, isEgg } from '../../systems/mounts.js';
import { fmtDuration, fmtNum } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon, elementIcon } from '../icons.js';
import { goldChip, matChip } from '../components.js';

function mountCard(state, el, m) {
  const def = MOUNTS[el]; const active = state.mounts.active === el; const p = state.player;
  if (isEgg(m)) { const h = hatchStatus(state, el);
    return `<section class="card mount-card el-${el}"><div class="mount-art"><span class="egg-big">${icon('egg')}</span></div>
      <div class="mount-body"><b>Uovo di ${esc(def.name)}</b><small class="el-tag el-${el}">${elementIcon(el)} ${ELEMENTS[el].name} · si sta schiudendo</small>
        <div class="bar"><i data-role="hatch" data-el="${el}" style="width:${h.pct * 100}%"></i></div><small class="time" data-role="hatch-t" data-el="${el}">${h.ready ? 'Pronto!' : `Si schiude tra ${fmtDuration(h.remaining)}`}</small>
        <button type="button" class="btn btn-primary btn-sm" data-act="egg-hatch" data-el="${el}" ${h.ready ? '' : 'disabled'}>Schiudi</button></div></section>`;
  }
  const lv = m.lv; const st = mountStage(lv); const need = lv >= MOUNT_MAX ? 0 : mountXpNeed(lv); const pct = need ? Math.min(100, (100 * m.xp) / need) : 100; const fi = feedInfo(state, el);
  const nx = nextStageAt(lv); const bonus = mountBonusLines(el, lv);
  return `<section class="card mount-card ${active ? 'active' : ''} el-${el}">
    <div class="mount-art"><img src="${mountImage(el, st)}" alt=""></div>
    <div class="mount-body"><b>${esc(def.stages[st - 1])}</b>
      <small class="el-tag el-${el}">${elementIcon(el)} ${ELEMENTS[el].name} · stadio ${st}/${STAGE_AT.length} · livello <b>${lv}</b>/${MOUNT_MAX}</small>
      <div class="bar xp"><i style="width:${pct}%"></i></div><small class="muted">${need ? `${fmtNum(m.xp)} / ${fmtNum(need)} esperienza` : 'Livello massimo'}${nx ? ` · prossimo stadio al livello ${nx}` : ''}</small>
      <div class="btn-row wrap">
        ${fi && !fi.max ? `<button type="button" class="btn btn-primary btn-sm" data-act="mount-feed" data-el="${el}" ${fi.ok ? '' : 'disabled'}>${icon('coin')} Nutri · ${fmtNum(fi.gold)}</button>` : ''}
        ${active ? '<span class="chip">In uso</span>' : `<button type="button" class="btn btn-ghost btn-sm" data-act="mount-use" data-el="${el}">Usa questa</button>`}</div></div>
    <div class="mount-det"><h5>Bonus${active ? '' : ' (solo se è in uso)'}</h5><ul class="mods">${bonus.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      <h5>Abilità di battaglia · ${esc(def.skill)}</h5><p class="small ${lv >= SKILL_AT ? '' : 'muted'}">${esc(mountSkillText(el, lv))}</p></div></section>`;
}
export function mountScreen(state) {
  const p = state.player; const owned = state.mounts.owned; const out = [];
  const intro = `<p class="hint" style="margin:0 2px 10px">La cavalcatura è sempre con te. <b>Cresce quando guadagni esperienza</b> (circa il ${Math.round(MOUNT_XP_SHARE * 100)}% di quella dell’eroe va alla cavalcatura in uso) oppure la <b>nutri con l’oro</b>. Ogni livello aumenta i suoi bonus; dal livello ${SKILL_AT} usa anche un’abilità negli scontri. Gli stadi illustrati arrivano ai livelli ${STAGE_AT.slice(1).join(', ')}.</p>`;
  if (!Object.keys(owned).length) {
    if (canClaimFirstEgg(state)) out.push(`<section class="card egg-card">${icon('egg')}<div><h3>Un uovo misterioso</h3><p class="muted">Un uovo di ${MOUNTS[p.element].name.toLowerCase()} ti aspetta. Si schiude in ${HATCH_MIN} minuti, poi la cavalcatura cresce con te fino al livello ${MOUNT_MAX}.</p>
      <button type="button" class="btn btn-primary" data-act="egg-claim">Ricevi l’uovo</button></div></section>`);
    else out.push(`<section class="card lockcard">${icon('egg')}<h3>Cavalcatura</h3><p class="muted">Al livello ${EGG_LEVEL} riceverai un uovo che si schiude con un timer. La cavalcatura cresce con te, dà bonus permanenti e, dal livello ${SKILL_AT}, un’abilità di battaglia.</p></section>`);
    return out.join('');
  }
  const order = Object.keys(owned).sort((a, b) => (state.mounts.active === a ? -1 : state.mounts.active === b ? 1 : 0));
  for (const el of order) out.push(mountCard(state, el, owned[el]));
  const others = Object.keys(MOUNTS).filter((e) => !owned[e]);
  if (others.length) {
    const rows = others.map((e) => { const i = newEggInfo(state, e); return `<div class="buyrow"><span><b>${esc(MOUNTS[e].name)}</b> <small class="muted">${ELEMENTS[e].name} · ${esc(MOUNTS[e].focus)}</small></span>
      <button type="button" class="btn btn-ghost btn-sm" data-act="mount-buy" data-el="${e}" ${i.ok ? '' : 'disabled'}>${i.ok || i.reason === 'Risorse insufficienti' ? `${fmtNum(NEW_EGG.gold)} oro + ${NEW_EGG.matN} ${esc(NEW_EGG.matName)}` : esc(i.reason)}</button></div>`; }).join('');
    out.push(`<section class="card"><h4 class="sub" style="margin-top:0">Altre cavalcature</h4><p class="muted small">Con una cavalcatura al livello ${NEW_EGG_MIN_LEVEL} puoi comprare l’uovo di un altro elemento. Ognuna ha bonus diversi: Grifone (Attacco, Velocità, tempo), Cinghiale (Difesa, danni, bottino), Ippocampo (Vita, cure, offline).</p>${rows}</section>`);
  }
  return intro + out.join('');
}
