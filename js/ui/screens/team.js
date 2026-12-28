// Compagni e cavalcature
import { COMPANIONS, COMP_SLOT_LEVELS, COMP_CONTEXTS, RECRUIT, compSlots, COMP_LEVEL_OFFSET, COMP_MAX } from '../../data/companions.js';
import { weaponTrait, hasShield } from '../../data/gear.js';
import { companionCalc } from '../../systems/companions.js';
import { MOUNTS, EGG_LEVEL, HATCH_MIN, NEW_EGG } from '../../data/mounts.js';
import { SUBCLASSES, SUB_IDS } from '../../data/classes.js';
import { ELEMENTS } from '../../data/elements.js';
import { mountImage } from '../../data/art.js';
import { mountOf, canClaimFirstEgg, hatchStatus, evolveInfo, newEggInfo, MAX_STAGE } from '../../systems/mounts.js';
import { recruitInfo, companionLevel } from '../../systems/companions.js';
import { fmtDuration, fmtNum } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon, elementIcon } from '../icons.js';
import { matChip, goldChip } from '../components.js';
function mountCards(state) {
  const p = state.player; const owned = state.mounts.owned; const out = [];
  if (!Object.keys(owned).length) {
    if (canClaimFirstEgg(state)) out.push(`<section class="card egg-card">${icon('egg')}<div><h3>Un uovo misterioso</h3><p class="muted">Un uovo di ${MOUNTS[p.element].name.toLowerCase()} ti aspetta. Si schiude in ${HATCH_MIN} minuti, poi la cavalcatura cresce con te e ti dà bonus sempre attivi.</p>
      <button type="button" class="btn btn-primary" data-act="egg-claim">Ricevi l’uovo</button></div></section>`);
    else out.push(`<section class="card lockcard">${icon('egg')}<h3>Cavalcatura</h3><p class="muted">Al livello ${EGG_LEVEL} riceverai un uovo che si schiude con un timer. La cavalcatura è sempre con te e cresce due volte (livello 30 e 40).</p></section>`);
  }
  for (const [el, m] of Object.entries(owned)) {
    const def = MOUNTS[el]; const active = state.mounts.active === el;
    const h = hatchStatus(state, el); const ev = evolveInfo(state, el);
    out.push(`<section class="card mount-card el-${el} ${active ? 'active' : ''}">
      <div class="mount-art">${m.stage >= 1 ? `<img src="${mountImage(el, m.stage)}" alt="">` : `<span class="egg-big">${icon('egg')}</span>`}</div>
      <div class="mount-body"><b>${esc(m.stage >= 1 ? def.stages[m.stage - 1] : `Uovo di ${def.name}`)}</b><small class="el-tag el-${el}">${elementIcon(el)} ${ELEMENTS[el].name}${m.stage >= 1 ? ` · stadio ${m.stage}/${MAX_STAGE}` : ' · si sta schiudendo'}</small>
        ${m.stage >= 1 ? `<p class="mbonus">${esc(def.text[m.stage - 1])}</p>` : `<div class="bar"><i data-role="hatch" data-el="${el}" style="width:${h.pct * 100}%"></i></div><small class="time" data-role="hatch-t" data-el="${el}">${h.ready ? 'Pronto!' : `Si schiude tra ${fmtDuration(h.remaining)}`}</small>`}
        <div class="btn-row wrap">
          ${m.stage === 0 ? `<button type="button" class="btn btn-primary btn-sm" data-act="egg-hatch" data-el="${el}" ${h.ready ? '' : 'disabled'}>Schiudi</button>` : ''}
          ${m.stage >= 1 && !active ? `<button type="button" class="btn btn-ghost btn-sm" data-act="mount-use" data-el="${el}">Usa questa</button>` : ''}
          ${m.stage >= 1 && active ? '<span class="chip">In uso</span>' : ''}</div>
        ${ev ? `<div class="evolve"><small>Evoluzione a <b>${esc(def.stages[ev.to - 1])}</b> (livello ${ev.lv})</small><div class="matrow">${goldChip(p.gold, ev.gold)}${matChip({ id: ev.matId, name: ev.matName }, p.materials[ev.matId] || 0, ev.matN)}</div>
          <button type="button" class="btn btn-primary btn-sm" data-act="mount-evolve" data-el="${el}" ${ev.ok ? '' : 'disabled'}>${ev.ok ? 'Evolvi' : esc(ev.reason)}</button></div>` : ''}</div></section>`);
  }
  const others = Object.keys(MOUNTS).filter((e) => !owned[e]).map((e) => ({ e, i: newEggInfo(state, e) })).filter((x) => x.i.reason !== 'Porta prima una cavalcatura al massimo' || true);
  if (Object.values(owned).some((m) => m.stage >= MAX_STAGE) && others.length) out.push(`<section class="card"><h4 class="sub" style="margin-top:0">Nuove uova</h4><p class="muted small">Con una cavalcatura al massimo puoi acquistare l’uovo di un altro elemento e collezionarle tutte (per l’Archivio).</p>
    ${others.map(({ e, i }) => `<div class="buyrow"><span><b>${esc(MOUNTS[e].name)}</b> <small class="muted">${ELEMENTS[e].name}</small></span><button type="button" class="btn btn-ghost btn-sm" data-act="mount-buy" data-el="${e}" ${i.ok ? '' : 'disabled'}>${fmtNum(NEW_EGG.gold)} oro + ${NEW_EGG.matN} ${esc(NEW_EGG.matName)}</button></div>`).join('')}</section>`);
  return out.join('');
}
function companionCards(state) {
  const p = state.player; const owned = state.team.owned;
  if (p.level < COMP_SLOT_LEVELS[0]) return `<section class="card lockcard">${icon('paw')}<h3>Compagni</h3><p class="muted">Al livello ${COMP_SLOT_LEVELS[0]} potrai scegliere il tuo primo compagno (il secondo al ${COMP_SLOT_LEVELS[1]}). La scelta è <b>definitiva</b>. Ogni compagno ha il suo equipaggiamento e <b>subentra quando il tuo eroe cade</b>, mai insieme a lui sul campo.</p></section>`;
  const mine = owned.map((sub, i) => {
    const c = COMPANIONS[sub]; const s = SUBCLASSES[sub]; const calc = companionCalc(state, sub); const active = i < compSlots(p.level);
    return `<div class="comp on el-${s.element}"><img class="comp-face" src="assets/characters/${c.look}_face.webp" alt="">
      <div class="comp-main"><b>${esc(c.name)}</b><small>${esc(c.title)} · ${esc(s.name)} · <span class="el-${s.element}">${ELEMENTS[s.element].name}</span> · liv. ${calc.level} · Potenza ${fmtNum(calc.power)}</small>
        <small class="muted">${active ? 'Pronto a subentrare.' : `Entra in squadra al livello ${COMP_SLOT_LEVELS[i]}.`}</small></div>
      <button type="button" class="btn btn-primary btn-sm" data-act="goto-char" data-i="${i + 1}">Equipaggia</button></div>`;
  }).join('');
  const next = owned.length < COMP_MAX ? owned.length : -1;
  let choose = '';
  if (next >= 0) {
    const need = COMP_SLOT_LEVELS[next];
    const roster = SUB_IDS.filter((s) => s !== p.subclass && !owned.includes(s)).map((s) => {
      const c = COMPANIONS[s]; const sub = SUBCLASSES[s]; const ri = recruitInfo(state, s); const wt = weaponTrait(s);
      return `<div class="comp pick el-${sub.element}"><img class="comp-face" src="assets/characters/${c.look}_face.webp" alt="">
        <div class="comp-main"><b>${esc(c.name)}</b><small>${esc(c.title)} · ${esc(sub.name)} · <span class="el-${sub.element}">${ELEMENTS[sub.element].name}</span> · ${esc(sub.role)}</small>
          <small class="muted">${sub.abilities.map((a) => esc(a.name)).join(' · ')}</small>
          <small class="muted">Arma ${esc(wt.name)}${hasShield(s) ? ' · usa lo scudo' : ''} · ${esc(sub.build)}</small></div>
        <button type="button" class="btn btn-primary btn-sm" data-act="comp-recruit" data-sub="${s}" ${ri.ok ? '' : 'disabled'} data-tip-title="Scegli ${esc(c.name)}" data-tip="${esc(ri.ok ? `Scelta definitiva. Costo: ${fmtNum(RECRUIT.gold)} oro e ${RECRUIT.matN} ${RECRUIT.matName}.` : ri.reason)}">Scegli</button></div>`;
    }).join('');
    choose = `<section class="card"><h4 class="sub" style="margin-top:0">Scegli il compagno ${next + 1} di ${COMP_MAX}</h4>
      <p class="muted small">${p.level >= need ? 'Posto sbloccato.' : `Si sblocca al livello ${need}.`} Costo: <b>${fmtNum(RECRUIT.gold)} oro</b> e <b>${RECRUIT.matN} ${esc(RECRUIT.matName)}</b>. <b>La scelta non si può cambiare.</b> Un compagno ha il suo equipaggiamento: i pezzi della sua sottoclasse cadono per lui (non per gli altri).</p>${roster}</section>`;
  }
  return `<section class="card"><p class="muted small">Quando il tuo eroe cade, i compagni <b>subentrano con la loro vita</b> e continuano lo scontro, una volta per scontro e mai insieme a te. Intervengono in: boss di zona, Incursioni, Spedizioni, Cacce all’Élite e Assedi. Il livello segue il tuo (−${COMP_LEVEL_OFFSET}); i punti statistica si distribuiscono da soli. Tu gestisci l’<b>equipaggiamento</b> dalla schermata Eroe, scorrendo a destra e a sinistra.</p>
    ${owned.length ? `<div class="slotline"><b>La tua squadra ${owned.length}/${COMP_MAX}</b></div>${mine}` : ''}</section>${choose}`;
}
export function teamScreen(state) {
  return `<h2 class="section-title">Cavalcatura</h2>${mountCards(state)}<h2 class="section-title">Compagni</h2>${companionCards(state)}`;
}
