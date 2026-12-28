// Schermata Eroe: personaggio con arma in mano, equipaggiamento, abilità, punti statistica, cavalcatura e risorse
import { ELEMENTS } from '../../data/elements.js';
import { SUBCLASSES } from '../../data/classes.js';
import { SLOTS } from '../../data/items.js';
import { STAT_KEYS, STAT_INFO, POINTS_PER_LEVEL, fmtPerPoint } from '../../data/stats.js';
import { lookOf, lookFace, auraColor } from '../../data/appearance.js';
import { HERO_FORMS, HERO_FORM_LEVELS, heroTier, hasShield } from '../../data/gear.js';
import { itemWeaponTrait } from '../../data/weapons.js';
import { itemImage, mountImage } from '../../data/art.js';
import { MOUNTS, mountBonusLines } from '../../data/mounts.js';
import { computeStats, describeMods } from '../../systems/stats.js';
import { freePoints, sumAlloc, mergeAlloc, isCapped, focusOf, respecRefund, draftPlan, nextCost, pointCost } from '../../systems/allocation.js';
import { COMPANIONS, COMP_SLOT_LEVELS, COMP_LEVEL_OFFSET } from '../../data/companions.js';
import { gearOf, companionCalc, companionLevel } from '../../systems/companions.js';
import { mountOf, canClaimFirstEgg, hatchStatus, isEgg } from '../../systems/mounts.js';
import { xpToNext, levelCapOf } from '../../systems/progression.js';
import { fmtNum, fmtStat } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon, statIcon } from '../icons.js';
import { itemGlyph, allMatChips, goldChip, figureHtml, ownerGear, ascBadge, ascCount, ascText, fold, segBar } from '../components.js';
import { mountScreen } from './mount.js';
import { roman, ascTier } from '../../data/prestige.js';
const LEFT = ['elmo', 'armatura', 'guanti', 'stivali'];
const RIGHT = ['arma', 'amuleto', 'anello', 'reliquia'];
function dollSlot(state, id, owner = 'hero') {
  const slot = SLOTS.find((x) => x.id === id); const it = ownerGear(state, owner)[id];
  const epic = it && ['epico', 'leggendario', 'mitico', 'ascesi'].includes(it.rarity);
  return `<button type="button" class="doll-slot ${it ? `r-${it.rarity}` : 'is-empty'} ${epic ? 'glow' : ''}" data-act="slot" data-slot="${id}" data-owner="${owner}">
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
  const bank = freePoints(p); const draftSum = sumAlloc(draft); const plan = draftPlan(state, draft);
  const spent = sumAlloc(p.alloc); const merged = mergeAlloc(p.alloc, draft);
  const base = computeStats(state).stats; const after = draftSum ? computeStats(state, state.equipped, merged).stats : base;
  const rows = STAT_KEYS.map((k) => {
    const info = STAT_INFO[k]; const rec = (focus[k] || 0) >= 2; const capped = isCapped(state, k, merged); const d = draft[k] || 0;
    const nxt = { ...draft, [k]: d + 1 }; const afford = !capped && draftPlan(state, nxt).gold <= p.gold;
    const cost = nextCost(state, draft, k);
    return `<div class="astat ${rec ? 'rec' : ''}">
      <div class="astat-main"><span class="stat-name" tabindex="0" data-tip-title="${esc(info.name)}" data-tip="${esc(tipFor(k, sub, rec))}">
          ${statIcon(k)} ${info.name}${rec ? ' <i class="star">★</i>' : ''} <i class="info">i</i></span>
        <small>${fmtPerPoint(k)} a punto · comprati ${p.alloc[k] || 0}${info.rating ? ` · valore ${fmtNum(base[`${k}v`])}` : ''}${capped ? ' · <em class="max">MAX</em>' : ''}</small>
        <small class="costline">Prossimo punto: <b>${bank > draftSum ? 'gratis' : `${fmtNum(cost)} oro`}</b></small></div>
      <div class="astat-val"><b>${fmtStat(k, base[k])}</b>${d ? `<em class="gain">→ ${fmtStat(k, after[k])}</em>` : ''}</div>
      <div class="astat-ctl">
        <button type="button" class="pm" data-act="stat-sub" data-stat="${k}" ${d ? '' : 'disabled'} aria-label="Togli un punto a ${info.name}">−</button>
        <span class="dr ${d ? 'on' : ''}">${d ? `+${d}` : ''}</span>
        <button type="button" class="pm" data-act="stat-add" data-stat="${k}" data-n="1" ${afford ? '' : 'disabled'} aria-label="Aggiungi un punto a ${info.name}">+</button>
        <button type="button" class="pm pm5" data-act="stat-add" data-stat="${k}" data-n="5" ${afford ? '' : 'disabled'} aria-label="Aggiungi cinque punti a ${info.name}">+5</button>
      </div></div>`;
  }).join('');
  const refund = respecRefund(p);
  return `<h2 class="section-title">Statistiche</h2><section class="card alloc">
    <div class="alloc-head"><div class="alloc-gold">${goldChip(p.gold)}</div>
      <div class="muted small">${bank ? `Punti gratuiti: <b>${bank}</b><br>` : ''}Comprati: ${spent}</div></div>
    <p class="build"><b>Build consigliata · ${esc(sub.name)}.</b> ${esc(sub.build)} Le statistiche con <i class="star">★</i> sono quelle su cui conviene puntare.</p>
    <p class="hint" style="margin:0 0 8px">Salendo di livello le statistiche di base crescono da sole. I punti extra si <b>comprano con l’oro</b>: ogni punto nella stessa statistica costa più del precedente.</p>
    <div class="astats">${rows}</div>
    <div class="plan ${draftSum ? 'on' : ''}">${draftSum ? `Bozza: <b>${draftSum}</b> punti · costo <b>${fmtNum(plan.gold)} oro</b>${plan.free ? ` (${plan.free} gratuiti)` : ''}` : 'Scegli quanti punti comprare con + e +5.'}</div>
    <div class="alloc-foot">
      <button type="button" class="btn btn-ghost btn-sm" data-act="stat-suggest">★ Consigliato</button>
      <button type="button" class="btn btn-ghost btn-sm" data-act="stat-clear" ${draftSum ? '' : 'disabled'}>Annulla</button>
      <button type="button" class="btn btn-primary btn-sm" data-act="stat-confirm" ${draftSum && plan.gold <= p.gold ? '' : 'disabled'}>Compra${draftSum ? ` (${draftSum})` : ''}</button></div>
    <div class="alloc-foot2"><button type="button" class="btn btn-ghost btn-sm" data-act="stat-respec" ${spent ? '' : 'disabled'}>Azzera i punti · rimborso ${fmtNum(refund)} oro</button></div>
    <p class="muted small">Tocca (o passa il mouse sul) nome di una statistica per sapere a cosa serve. L’azzeramento restituisce il 50% dell’oro speso e i punti gratuiti.</p></section>`;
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
function heroPage(state) {
  const p = state.player; const el = ELEMENTS[p.element]; const sub = SUBCLASSES[p.subclass];
  const look = lookOf(p); const aura = auraColor(p); const { mods, power } = computeStats(state);
  const cap = levelCapOf(p); const need = p.level >= cap ? 0 : xpToNext(p.level); const pct = need ? Math.min(100, (p.xp / need) * 100) : 100;
  const modLines = describeMods(mods); const toSpend = freePoints(p) - sumAlloc(ui.draft);
  const tier = heroTier(state); const w = state.equipped.arma; const sh = state.equipped.scudo; const m = mountOf(state);
  const wt = itemWeaponTrait(w, p.subclass);
  const asc = ascCount(state); const at = asc ? ascTier(asc) : null; const mb = mountBadge(state);
  const header = `<section class="card hero-card el-${el.id} ${asc ? 'asc' : ''}" style="--aura:${aura}${at ? `;--ac:${at.color}` : ''}">
    <div class="avatar-wrap"><img class="avatar" src="${lookFace(look.id)}" alt="">${asc ? ascBadge(state, 40, 'av-asc') : ''}</div>
    <div class="hero-info"><h1 class="hero-name">${asc ? '<span class="name-star">★</span> ' : ''}${esc(p.name)}</h1>
      ${asc ? `<div class="asc-line"><b>${ascText(state)}</b> · ${at.name}</div>` : ''}
      <div class="hero-sub">${el.name} · ${sub.name}${p.title ? ` · «${esc(p.title)}»` : ''}</div>
      <div class="lvl-row"><span class="lvl">Livello ${p.level}${asc ? ` <em class="lvl-asc">· ★ ${roman(asc)}</em>` : ''}</span><span class="muted">${need ? `${fmtNum(p.xp)} / ${fmtNum(need)} XP` : 'Livello massimo'}</span></div>
      <div class="bar xp"><i style="width:${pct}%"></i></div></div>
    <div class="power-badge"><small>Potenza</small><b>${fmtNum(power)}</b></div></section>`;
  const tabs = segBar([['equip', 'Equip', 'hero'], ['stats', 'Statistiche', 'ATK', toSpend > 0 ? toSpend : 0], ['abil', 'Abilità', 'star'], ['mount', 'Cavalcatura', 'egg', mb]], ui.hTab, 'htab');
  let body = '';
  if (ui.hTab === 'stats') {
    body = `<div id="alloc"></div>${allocCard(state)}
      ${fold('bonus', 'Bonus attivi', modLines.length ? `<ul class="mods">${modLines.map((m2) => `<li>${esc(m2)}</li>`).join('')}</ul>` : '<p class="muted">Nessun bonus attivo.</p>', { note: `${modLines.length}` })}
      ${fold('talenti', 'Talenti', `<div class="talents"><div><span class="chip el-${el.id}">${elementIcon(el.id)} ${el.name}</span><p><b>${el.passiveName}.</b> ${el.passiveText}</p>
        <p class="muted small">Vantaggio su ${ELEMENTS[el.beats].name} (+25% danno) · Debole contro ${ELEMENTS[el.weakTo].name} (-20%). Gli oggetti del tuo elemento ricevono +10% alle statistiche (sintonia).</p></div>
        <div><span class="chip">${sub.name}</span><p><b>Passiva.</b> ${sub.passive}</p>${wt ? `<p class="small"><b>Arma ${esc(wt.name)}${wt.mastery ? ' · Maestria' : ''}.</b> ${esc(wt.text)}</p>` : ''}</div></div>`)}
      ${fold('risorse', 'Risorse', `<div class="matrow">${goldChip(p.gold)}${allMatChips(state)}</div><p class="muted small">I materiali arrivano da missioni, boss e smantellando oggetti: servono nella Forgia.</p>`)}`;
  } else if (ui.hTab === 'abil') body = abilitiesCard(state);
  else if (ui.hTab === 'mount') body = mountScreen(state);
  else {
    const mountLine = m && !isEgg(m) ? `<button type="button" class="mount-chip" data-act="goto-mount"><img src="${mountImage(state.mounts.active, m.stage)}" alt=""><span><b>${esc(MOUNTS[state.mounts.active].stages[m.stage - 1])} · livello ${m.lv}</b><small>${esc(mountBonusLines(state.mounts.active, m.lv).slice(0, 2).join(' · '))}</small></span></button>` : '';
    body = `<section class="doll-stage el-${el.id}" style="--aura:${aura}">
      <div class="doll-col">${LEFT.map((id) => dollSlot(state, id)).join('')}</div>
      <div class="doll-char tier-${tier} ${asc ? 'ascended' : ''}" ${at ? `style="--ac:${at.color}"` : ''} data-act="hero-swing" title="Tocca per mostrare l’arma">${asc ? `<div class="asc-ribbon">${ascBadge(state, 30, 'rb-asc')}<span>★ ${ascText(state)}</span></div>` : ''}${figureHtml({ look: look.id, tier, weapon: w ? { img: itemImage(w), rarity: w.rarity } : null, shield: sh ? { img: itemImage(sh) } : null })}
        <div class="plate"><b>${asc ? '★ ' : ''}${esc(p.name)}</b><small>${look.label} · Forma ${HERO_FORMS[tier - 1]}</small></div></div>
      <div class="doll-col">${RIGHT.map((id) => dollSlot(state, id)).join('')}</div></section>
      ${hasShield(p.subclass) ? `<div class="doll-extra">${dollSlot(state, 'scudo')}</div>` : ''}
      <div class="doll-tools"><button type="button" class="btn btn-ghost btn-sm" data-act="customize">${icon('brush')} Personalizza aspetto</button></div>
      <p class="hint center">Forma: <b>${HERO_FORMS[tier - 1]}</b>${tier < 3 ? ` · prossima evoluzione al livello ${HERO_FORM_LEVELS[tier]}` : ' · forma massima'}</p>${mountLine}`;
  }
  return `${header}${tabs}${body}`;
}
export const mountBadge = (state) => { let n = canClaimFirstEgg(state) ? 1 : 0; for (const e of Object.keys(state.mounts.owned)) { const h = hatchStatus(state, e); if (h && h.ready) n += 1; } return n; };

// ---------- Barra dei personaggi (scorri a destra e a sinistra per cambiare) ----------
export const charList = (state) => ['hero', ...state.team.owned];
export function charBar(state) {
  const list = charList(state); if (ui.charIdx >= list.length) ui.charIdx = 0;
  const chips = list.map((o, i) => `<button type="button" class="char-chip ${ui.charIdx === i ? 'on' : ''}" data-act="char" data-i="${i}">
      <img src="${lookFace(o === 'hero' ? lookOf(state.player).id : COMPANIONS[o].look)}" alt=""><span>${o === 'hero' && ascCount(state) ? '★ ' : ''}${esc(o === 'hero' ? state.player.name : COMPANIONS[o].name)}</span></button>`).join('');
  const pending = state.player.level >= COMP_SLOT_LEVELS[0] && state.team.owned.length < Math.min(2, COMP_SLOT_LEVELS.filter((l) => state.player.level >= l).length);
  const hint = list.length > 1 ? '<p class="hint center swipe-hint">Scorri a destra o a sinistra per cambiare personaggio.</p>'
    : pending ? '<button type="button" class="points-banner" data-act="goto-team">★ Puoi scegliere un compagno (scelta definitiva)</button>'
      : `<p class="hint center">Al livello ${COMP_SLOT_LEVELS[0]} potrai scegliere il tuo primo compagno: avrà un suo equipaggiamento.</p>`;
  return `<div class="char-bar">${chips}</div>${hint}`;
}
// ---------- Pagina di un compagno ----------
function companionPage(state, sub) {
  const def = COMPANIONS[sub]; const s = SUBCLASSES[sub]; const el = ELEMENTS[s.element]; const gear = gearOf(state, sub); const calc = companionCalc(state, sub);
  const w = gear.arma; const sh = gear.scudo; const cl = calc.level; const st = calc.stats; const mods = describeMods(calc.mods);
  const abil = s.abilities.map((a) => { const open = cl >= a.lv; return `<div class="abil ${open ? '' : 'locked'}" data-tip-title="${esc(a.name)}" data-tip="${esc(`${a.text}\nRicarica: ${a.cd} turni.`)}">
      <span class="abil-ico">${open ? icon('star') : icon('lock')}</span><div><b>${esc(a.name)}</b><small>${open ? esc(a.text) : `Livello ${a.lv}`}</small></div></div>`; }).join('');
  const stat = (k, v) => `<li><span>${statIcon(k)} ${STAT_INFO[k].name}</span><b>${fmtStat(k, v)}</b></li>`;
  const wt = itemWeaponTrait(w, sub);
  return `<section class="card hero-card el-${el.id}" style="--aura:${el.glow}">
      <img class="avatar" src="${lookFace(def.look)}" alt="">
      <div class="hero-info"><h1 class="hero-name">${esc(def.name)}</h1><div class="hero-sub">${esc(def.title)} · ${esc(s.name)}</div>
        <div class="lvl-row"><span class="lvl">Livello ${cl}</span><span class="muted">segue il tuo (−${COMP_LEVEL_OFFSET})</span></div></div>
      <div class="power-badge"><small>Potenza</small><b>${fmtNum(calc.power)}</b></div></section>
    <section class="doll-stage el-${el.id}" style="--aura:${el.glow}">
      <div class="doll-col">${LEFT.map((id) => dollSlot(state, id, sub)).join('')}</div>
      <div class="doll-char tier-1" data-act="hero-swing" data-aura="${el.glow}">${figureHtml({ look: def.look, tier: 1, weapon: w ? { img: itemImage(w), rarity: w.rarity } : null, shield: sh ? { img: itemImage(sh) } : null })}
        <div class="plate"><b>${esc(def.name)}</b><small>${esc(def.title)}</small></div></div>
      <div class="doll-col">${RIGHT.map((id) => dollSlot(state, id, sub)).join('')}</div></section>
    ${hasShield(sub) ? `<div class="doll-extra">${dollSlot(state, 'scudo', sub)}</div>` : ''}
    <p class="hint">Quando il tuo eroe cade, <b>${esc(def.name)}</b> subentra e continua lo scontro (boss, Incursioni, Spedizioni, Cacce e Assedi). Equipaggialo dallo zaino: i pezzi della sua sottoclasse (<b>${esc(s.name)}</b>) cadono solo per lui e per te.${wt ? ` L’arma <b>${esc(wt.name)}</b>: ${esc(wt.text)}.` : ''}</p>
    <h2 class="section-title">Abilità</h2><section class="card abil-card">${abil}</section>
    <h2 class="section-title">Statistiche</h2><section class="card"><p class="muted small">I punti statistica di un compagno si distribuiscono da soli seguendo la build della sua sottoclasse: tu ti occupi solo dell’equipaggiamento.</p>
      <ul class="stat-list">${stat('VIT', st.VIT)}${stat('ATK', st.ATK)}${stat('DEF', st.DEF)}${stat('VEL', st.VEL)}${stat('CRT', st.CRT)}${stat('CRD', st.CRD)}${stat('SCH', st.SCH)}${stat('FOR', st.FOR)}</ul></section>
    ${mods.length ? `<h2 class="section-title">Bonus attivi</h2><section class="card"><ul class="mods">${mods.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></section>` : ''}`;
}
export function heroScreen(state) {
  const list = charList(state); if (ui.charIdx >= list.length) ui.charIdx = 0;
  const who = list[ui.charIdx];
  return charBar(state) + (who === 'hero' ? heroPage(state) : companionPage(state, who));
}
