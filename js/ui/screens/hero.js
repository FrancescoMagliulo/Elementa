// Schermata Eroe: personaggio con equipaggiamento, punti statistica, bonus e risorse
import { ELEMENTS } from '../../data/elements.js';
import { SUBCLASSES } from '../../data/classes.js';
import { SLOTS } from '../../data/items.js';
import { ZONES } from '../../data/missions.js';
import { STAT_KEYS, STAT_INFO, POINTS_PER_LEVEL, fmtPerPoint } from '../../data/stats.js';
import { lookOf, lookArt, lookFace, auraColor } from '../../data/appearance.js';
import { computeStats, describeMods } from '../../systems/stats.js';
import { availablePoints, sumAlloc, mergeAlloc, isCapped, focusOf, respecCost } from '../../systems/allocation.js';
import { xpToNext, LEVEL_CAP } from '../../systems/progression.js';
import { fmtNum, fmtStat } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon, statIcon } from '../icons.js';
import { itemGlyph } from '../components.js';
const LEFT = ['elmo', 'armatura', 'guanti', 'stivali'];
const RIGHT = ['arma', 'amuleto', 'anello', 'reliquia'];
function dollSlot(state, id) {
  const slot = SLOTS.find((s) => s.id === id); const it = state.equipped[id];
  const epic = it && ['epico', 'leggendario', 'mitico'].includes(it.rarity);
  return `<button type="button" class="doll-slot ${it ? `r-${it.rarity}` : 'is-empty'} ${epic ? 'glow' : ''}" data-act="slot" data-slot="${id}">
    ${it ? itemGlyph(it) : `<span class="tile-ico">${slotIcon(id)}</span>`}<span class="doll-name">${slot.name}</span>${it ? `<small>Liv. ${it.ilvl}</small>` : ''}</button>`;
}
function tipFor(stat, sub, recommended) {
  const info = STAT_INFO[stat];
  const lines = [info.desc, `Ogni punto: ${fmtPerPoint(stat)}${info.cap ? ` · massimo ${info.cap}%` : ''}.`,
    info.combat ? 'Conta già nella Potenza; avrà effetto in combattimento dalla Fase 3.' : 'Già attiva sul bottino delle missioni.'];
  if (recommended) lines.push(`★ Consigliata per la tua sottoclasse (${sub.name}).`);
  return lines.join('\n');
}
function allocCard(state) {
  const p = state.player; const sub = SUBCLASSES[p.subclass]; const focus = focusOf(p); const draft = ui.draft;
  const avail = availablePoints(p); const draftSum = sumAlloc(draft); const left = Math.max(0, avail - draftSum);
  const spent = sumAlloc(p.alloc); const merged = mergeAlloc(p.alloc, draft);
  const base = computeStats(state).stats; const after = draftSum ? computeStats(state, state.equipped, merged).stats : base;
  const rows = STAT_KEYS.map((k) => {
    const info = STAT_INFO[k]; const rec = (focus[k] || 0) >= 2; const capped = isCapped(state, k, merged); const d = draft[k] || 0;
    const canAdd = left > 0 && !capped;
    return `<div class="astat ${rec ? 'rec' : ''}">
      <div class="astat-main"><span class="stat-name" tabindex="0" data-tip-title="${esc(info.name)}" data-tip="${esc(tipFor(k, sub, rec))}">
          ${statIcon(k)} ${info.name}${rec ? ' <i class="star">★</i>' : ''} <i class="info">i</i></span>
        <small>${fmtPerPoint(k)} a punto · assegnati ${p.alloc[k] || 0}${capped ? ' · <em class="max">MAX</em>' : ''}</small></div>
      <div class="astat-val"><b>${fmtStat(k, base[k])}</b>${d ? `<em class="gain">→ ${fmtStat(k, after[k])}</em>` : ''}</div>
      <div class="astat-ctl">
        <button type="button" class="pm" data-act="stat-sub" data-stat="${k}" ${d ? '' : 'disabled'} aria-label="Togli un punto a ${info.name}">−</button>
        <span class="dr ${d ? 'on' : ''}">${d ? `+${d}` : ''}</span>
        <button type="button" class="pm" data-act="stat-add" data-stat="${k}" data-n="1" ${canAdd ? '' : 'disabled'} aria-label="Aggiungi un punto a ${info.name}">+</button>
        <button type="button" class="pm pm5" data-act="stat-add" data-stat="${k}" data-n="5" ${canAdd ? '' : 'disabled'} aria-label="Aggiungi cinque punti a ${info.name}">+5</button>
      </div></div>`;
  }).join('');
  const cost = respecCost(p);
  const note = avail === 0 && spent === 0 ? `<p class="hint">Sali di livello per ottenere ${POINTS_PER_LEVEL} punti statistica a ogni livello.</p>` : '';
  return `<h2 class="section-title">Statistiche</h2><section class="card alloc">
    <div class="alloc-head"><div class="alloc-points ${left > 0 ? 'has' : ''}"><b>${left}</b><span>punti da distribuire</span></div>
      <div class="muted small">+${POINTS_PER_LEVEL} a ogni livello<br>Spesi: ${spent}</div></div>
    <p class="build"><b>Build consigliata · ${esc(sub.name)}.</b> ${esc(sub.build)} Le statistiche con <i class="star">★</i> sono quelle su cui conviene puntare.</p>
    ${note}<div class="astats">${rows}</div>
    <div class="alloc-foot">
      <button type="button" class="btn btn-ghost btn-sm" data-act="stat-suggest" ${left > 0 ? '' : 'disabled'}>★ Distribuisci consigliato</button>
      <button type="button" class="btn btn-ghost btn-sm" data-act="stat-clear" ${draftSum ? '' : 'disabled'}>Annulla</button>
      <button type="button" class="btn btn-primary btn-sm" data-act="stat-confirm" ${draftSum ? '' : 'disabled'}>Conferma${draftSum ? ` (${draftSum})` : ''}</button></div>
    <div class="alloc-foot2"><button type="button" class="btn btn-ghost btn-sm" data-act="stat-respec" ${spent ? '' : 'disabled'}>Azzera i punti · ${cost ? `${fmtNum(cost)} oro` : 'la prima volta è gratis'}</button></div>
    <p class="muted small">Tocca (o passa il mouse sul) nome di una statistica per sapere a cosa serve.</p></section>`;
}
export function heroScreen(state) {
  const p = state.player; const el = ELEMENTS[p.element]; const sub = SUBCLASSES[p.subclass];
  const look = lookOf(p); const aura = auraColor(p); const { mods, power } = computeStats(state);
  const need = p.level >= LEVEL_CAP ? 0 : xpToNext(p.level); const pct = need ? Math.min(100, (p.xp / need) * 100) : 100;
  const modLines = describeMods(mods); const toSpend = availablePoints(p) - sumAlloc(ui.draft);
  const mats = ZONES.map((z) => { const n = p.materials[z.material.id] || 0;
    return `<div class="mat ${n ? '' : 'zero'}">${icon('gem')}<span>${z.material.name}</span><b>${fmtNum(n)}</b></div>`; }).join('');
  return `<section class="card hero-card el-${el.id}" style="--aura:${aura}">
    <img class="avatar" src="${lookFace(look.id)}" alt="">
    <div class="hero-info"><h1 class="hero-name">${esc(p.name)}</h1>
      <div class="hero-sub">${el.name} · ${sub.name}${p.title ? ` · «${esc(p.title)}»` : ''}</div>
      <div class="lvl-row"><span class="lvl">Livello ${p.level}</span><span class="muted">${need ? `${fmtNum(p.xp)} / ${fmtNum(need)} XP` : 'Livello massimo'}</span></div>
      <div class="bar xp"><i style="width:${pct}%"></i></div></div>
    <div class="power-badge"><small>Potenza</small><b>${fmtNum(power)}</b></div></section>
  ${toSpend > 0 ? `<button type="button" class="points-banner" data-act="goto-alloc">★ Hai ${toSpend} punti statistica da distribuire</button>` : ''}
  <section class="doll-stage el-${el.id}" style="--aura:${aura}">
    <div class="doll-col">${LEFT.map((id) => dollSlot(state, id)).join('')}</div>
    <div class="doll-char"><img src="${lookArt(look.id)}" alt="${esc(p.name)}"><div class="plate"><b>${esc(p.name)}</b><small>${look.label}</small></div></div>
    <div class="doll-col">${RIGHT.map((id) => dollSlot(state, id)).join('')}</div></section>
  <div class="doll-tools"><button type="button" class="btn btn-ghost btn-sm" data-act="customize">${icon('brush')} Personalizza aspetto</button></div>
  <p class="hint">Gli oggetti del tuo elemento (${el.name}) ricevono <b>+10%</b> alle statistiche: sintonia.</p>
  <div id="alloc"></div>${allocCard(state)}
  <h2 class="section-title">Bonus attivi</h2><section class="card">${modLines.length ? `<ul class="mods">${modLines.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : '<p class="muted">Nessun bonus attivo.</p>'}</section>
  <h2 class="section-title">Talenti</h2><section class="card talents">
    <div><span class="chip el-${el.id}">${elementIcon(el.id)} ${el.name}</span><p><b>${el.passiveName}.</b> ${el.passiveText}</p>
      <p class="muted small">Vantaggio su ${ELEMENTS[el.beats].name} · Debole contro ${ELEMENTS[el.weakTo].name}</p></div>
    <div><span class="chip">${sub.name}</span><p><b>Passiva.</b> ${sub.passive}</p>
      <p><b>${sub.ability.name}.</b> ${sub.ability.text} <span class="muted small">(in combattimento, dalla Fase 3)</span></p></div></section>
  <h2 class="section-title">Risorse</h2><section class="card"><div class="mat gold">${icon('coin')}<span>Oro</span><b>${fmtNum(p.gold)}</b></div>
    <div class="mats">${mats}</div><p class="muted small">I materiali serviranno per forgiare e potenziare (Fase 2).</p></section>`;
}
