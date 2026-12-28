// Schermata Eroe: personaggio con arma in mano, equipaggiamento, abilità, punti statistica, cavalcatura e risorse
import { ELEMENTS } from '../../data/elements.js';
import { SUBCLASSES } from '../../data/classes.js';
import { SLOTS } from '../../data/items.js';
import { STAT_KEYS, STAT_INFO, POINTS_PER_LEVEL, fmtPerPoint } from '../../data/stats.js';
import { lookOf, lookFace, auraColor } from '../../data/appearance.js';
import { HERO_FORMS, HERO_FORM_LEVELS, heroTier, hasShield, weaponTrait } from '../../data/gear.js';
import { itemImage, mountImage } from '../../data/art.js';
import { MOUNTS, EGG_LEVEL } from '../../data/mounts.js';
import { computeStats, describeMods } from '../../systems/stats.js';
import { availablePoints, sumAlloc, mergeAlloc, isCapped, focusOf, respecCost } from '../../systems/allocation.js';
import { mountOf, canClaimFirstEgg, hatchStatus } from '../../systems/mounts.js';
import { xpToNext, LEVEL_CAP } from '../../systems/progression.js';
import { fmtNum, fmtStat } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon, statIcon } from '../icons.js';
import { itemGlyph, allMatChips, goldChip, figureHtml } from '../components.js';
const LEFT = ['elmo', 'armatura', 'guanti', 'stivali'];
const RIGHT = ['arma', 'amuleto', 'anello', 'reliquia'];
function dollSlot(state, id) {
  const slot = SLOTS.find((s) => s.id === id); const it = state.equipped[id];
  const epic = it && ['epico', 'leggendario', 'mitico'].includes(it.rarity);
  return `<button type="button" class="doll-slot ${it ? `r-${it.rarity}` : 'is-empty'} ${epic ? 'glow' : ''}" data-act="slot" data-slot="${id}">
    ${it ? itemGlyph(it) : `<span class="tile-ico">${slotIcon(id)}</span>`}<span class="doll-name">${slot.name}</span>${it ? `<small>Liv. ${it.ilvl}${it.plus ? ` · +${it.plus}` : ''}</small>` : ''}</button>`;
}
function tipFor(stat, sub, recommended) {
  const info = STAT_INFO[stat];
  const lines = [info.desc, `Ogni punto: ${fmtPerPoint(stat)}${info.cap ? ` · massimo ${info.cap}%` : ''}.`,
    info.combat ? 'Conta nella Potenza e negli scontri.' : 'Aumenta la rarità del bottino e dà colpi fortunati negli scontri.'];
  if (info.rating) lines.push('Più sali di livello, più valore serve per la stessa percentuale: tienilo aggiornato con punti e oggetti.');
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
        <small>${fmtPerPoint(k)} a punto · assegnati ${p.alloc[k] || 0}${info.rating ? ` · valore ${fmtNum(base[`${k}v`])}` : ''}${capped ? ' · <em class="max">MAX</em>' : ''}</small></div>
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
function abilitiesCard(state) {
  const p = state.player; const sub = SUBCLASSES[p.subclass];
  return `<h2 class="section-title">Abilità</h2><section class="card abil-card">
    <p class="muted small">Le usi in automatico negli scontri: la più potente disponibile, quando è pronta.</p>
    ${sub.abilities.map((a) => { const open = p.level >= a.lv;
      return `<div class="abil ${open ? '' : 'locked'}" data-tip-title="${esc(a.name)}" data-tip="${esc(`${a.text}\nRicarica: ${a.cd} turni.${open ? '' : `\nSi sblocca al livello ${a.lv}.`}`)}">
        <span class="abil-ico fx-${a.fx.split('-')[0]}">${open ? icon('star') : icon('lock')}</span>
        <div><b>${esc(a.name)}</b><small>${open ? esc(a.text) : `Livello ${a.lv}`}</small></div></div>`; }).join('')}</section>`;
}
export function heroScreen(state) {
  const p = state.player; const el = ELEMENTS[p.element]; const sub = SUBCLASSES[p.subclass];
  const look = lookOf(p); const aura = auraColor(p); const { mods, power } = computeStats(state);
  const need = p.level >= LEVEL_CAP ? 0 : xpToNext(p.level); const pct = need ? Math.min(100, (p.xp / need) * 100) : 100;
  const modLines = describeMods(mods); const toSpend = availablePoints(p) - sumAlloc(ui.draft);
  const tier = heroTier(state); const w = state.equipped.arma; const sh = state.equipped.scudo; const m = mountOf(state); const egg = canClaimFirstEgg(state);
  const eggHatching = Object.entries(state.mounts.owned).find(([e, mm]) => mm.stage === 0 && hatchStatus(state, e) && hatchStatus(state, e).ready);
  const wt = w && w.sub === p.subclass ? weaponTrait(p.subclass) : null;
  const mountChip = m && m.stage >= 1 ? `<button type="button" class="mount-chip" data-act="goto-team"><img src="${mountImage(state.mounts.active, m.stage)}" alt=""><span><b>${esc(MOUNTS[state.mounts.active].stages[m.stage - 1])}</b><small>${esc(MOUNTS[state.mounts.active].text[m.stage - 1])}</small></span></button>`
    : (egg || eggHatching) ? `<button type="button" class="mount-chip alert" data-act="goto-team">${icon('egg')}<span><b>${egg ? 'Hai un uovo di cavalcatura!' : 'L’uovo è pronto a schiudersi!'}</b><small>Tocca per ritirarlo</small></span></button>`
    : p.level < EGG_LEVEL ? `<p class="hint center">Al livello ${EGG_LEVEL} riceverai un uovo di cavalcatura.</p>` : '';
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
    <div class="doll-char tier-${tier}" data-act="hero-swing" title="Tocca per mostrare l’arma">${figureHtml({ look: look.id, tier, weapon: w ? { img: itemImage(w), rarity: w.rarity } : null, shield: sh ? { img: itemImage(sh) } : null })}
      <div class="plate"><b>${esc(p.name)}</b><small>${look.label} · Forma ${HERO_FORMS[tier - 1]}</small></div></div>
    <div class="doll-col">${RIGHT.map((id) => dollSlot(state, id)).join('')}</div></section>
  ${hasShield(p.subclass) ? `<div class="doll-extra">${dollSlot(state, 'scudo')}</div>` : ''}
  <div class="doll-tools"><button type="button" class="btn btn-ghost btn-sm" data-act="customize">${icon('brush')} Personalizza aspetto</button></div>
  <p class="hint center">Forma dell’eroe: <b>${HERO_FORMS[tier - 1]}</b>${tier < 3 ? ` · prossima evoluzione al livello ${HERO_FORM_LEVELS[tier]}` : ' · forma massima'}</p>
  ${mountChip}
  <p class="hint">Gli oggetti del tuo elemento (${el.name}) ricevono <b>+10%</b> alle statistiche: sintonia.${wt ? ` L’arma <b>${esc(wt.name)}</b>: ${esc(wt.text)}.` : ''}</p>
  ${abilitiesCard(state)}
  <div id="alloc"></div>${allocCard(state)}
  <h2 class="section-title">Bonus attivi</h2><section class="card">${modLines.length ? `<ul class="mods">${modLines.map((m2) => `<li>${esc(m2)}</li>`).join('')}</ul>` : '<p class="muted">Nessun bonus attivo.</p>'}</section>
  <h2 class="section-title">Talenti</h2><section class="card talents">
    <div><span class="chip el-${el.id}">${elementIcon(el.id)} ${el.name}</span><p><b>${el.passiveName}.</b> ${el.passiveText}</p>
      <p class="muted small">Vantaggio su ${ELEMENTS[el.beats].name} (+25% danno) · Debole contro ${ELEMENTS[el.weakTo].name} (-20%)</p></div>
    <div><span class="chip">${sub.name}</span><p><b>Passiva.</b> ${sub.passive}</p></div></section>
  <h2 class="section-title">Risorse</h2><section class="card"><div class="matrow">${goldChip(p.gold)}${allMatChips(state)}</div>
    <p class="muted small">I materiali si ottengono dalle missioni, dai boss e smantellando gli oggetti: servono nella Forgia.</p></section>`;
}
