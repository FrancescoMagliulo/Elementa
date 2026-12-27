// Schermata Eroe: personaggio con equipaggiamento, statistiche, bonus e risorse
import { ELEMENTS } from '../../data/elements.js';
import { SUBCLASSES } from '../../data/classes.js';
import { SLOTS, STAT_ORDER, STAT_LABEL } from '../../data/items.js';
import { ZONES } from '../../data/missions.js';
import { lookOf, lookArt, lookFace, auraColor } from '../../data/appearance.js';
import { computeStats, describeMods } from '../../systems/stats.js';
import { xpToNext, LEVEL_CAP } from '../../systems/progression.js';
import { fmtNum, fmtStat } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon, statIcon } from '../icons.js';
import { itemGlyph } from '../components.js';

const LEFT = ['elmo', 'armatura', 'guanti', 'stivali'];
const RIGHT = ['arma', 'amuleto', 'anello', 'reliquia'];

function dollSlot(state, id) {
  const slot = SLOTS.find((s) => s.id === id);
  const it = state.equipped[id];
  const epic = it && ['epico', 'leggendario', 'mitico'].includes(it.rarity);
  return `<button type="button" class="doll-slot ${it ? `r-${it.rarity}` : 'is-empty'} ${epic ? 'glow' : ''}" data-act="slot" data-slot="${id}">
    ${it ? itemGlyph(it) : `<span class="tile-ico">${slotIcon(id)}</span>`}
    <span class="doll-name">${slot.name}</span>
    ${it ? `<small>Liv. ${it.ilvl}</small>` : ''}
  </button>`;
}

export function heroScreen(state) {
  const p = state.player;
  const el = ELEMENTS[p.element];
  const sub = SUBCLASSES[p.subclass];
  const look = lookOf(p);
  const aura = auraColor(p);
  const { stats, mods, power } = computeStats(state);
  const need = p.level >= LEVEL_CAP ? 0 : xpToNext(p.level);
  const pct = need ? Math.min(100, (p.xp / need) * 100) : 100;

  const statRows = STAT_ORDER.map((k) => `
    <div class="stat"><span class="stat-name">${statIcon(k)} ${STAT_LABEL[k]}</span><b>${fmtStat(k, stats[k])}</b></div>`).join('');

  const modLines = describeMods(mods);

  const mats = ZONES.map((z) => {
    const n = p.materials[z.material.id] || 0;
    return `<div class="mat ${n ? '' : 'zero'}">${icon('gem')}<span>${z.material.name}</span><b>${fmtNum(n)}</b></div>`;
  }).join('');

  return `
  <section class="card hero-card el-${el.id}" style="--aura:${aura}">
    <img class="avatar" src="${lookFace(look.id)}" alt="">
    <div class="hero-info">
      <h1 class="hero-name">${esc(p.name)}</h1>
      <div class="hero-sub">${el.name} · ${sub.name}${p.title ? ` · «${esc(p.title)}»` : ''}</div>
      <div class="lvl-row"><span class="lvl">Livello ${p.level}</span>
        <span class="muted">${need ? `${fmtNum(p.xp)} / ${fmtNum(need)} XP` : 'Livello massimo'}</span></div>
      <div class="bar xp"><i style="width:${pct}%"></i></div>
    </div>
    <div class="power-badge"><small>Potenza</small><b>${fmtNum(power)}</b></div>
  </section>

  <section class="doll-stage el-${el.id}" style="--aura:${aura}">
    <div class="doll-col">${LEFT.map((id) => dollSlot(state, id)).join('')}</div>
    <div class="doll-char">
      <img src="${lookArt(look.id)}" alt="${esc(p.name)}">
      <div class="plate"><b>${esc(p.name)}</b><small>${look.label}</small></div>
    </div>
    <div class="doll-col">${RIGHT.map((id) => dollSlot(state, id)).join('')}</div>
  </section>
  <p class="hint">Gli oggetti del tuo elemento (${el.name}) ricevono <b>+10%</b> alle statistiche: sintonia.</p>

  <h2 class="section-title">Statistiche</h2>
  <section class="card stats-grid">${statRows}</section>

  <h2 class="section-title">Bonus attivi</h2>
  <section class="card">
    ${modLines.length ? `<ul class="mods">${modLines.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : '<p class="muted">Nessun bonus attivo.</p>'}
  </section>

  <h2 class="section-title">Talenti</h2>
  <section class="card talents">
    <div><span class="chip el-${el.id}">${elementIcon(el.id)} ${el.name}</span>
      <p><b>${el.passiveName}.</b> ${el.passiveText}</p>
      <p class="muted small">Vantaggio su ${ELEMENTS[el.beats].name} · Debole contro ${ELEMENTS[el.weakTo].name}</p></div>
    <div><span class="chip">${sub.name}</span>
      <p><b>Passiva.</b> ${sub.passive}</p>
      <p><b>${sub.ability.name}.</b> ${sub.ability.text} <span class="muted small">(in combattimento, dalla Fase 3)</span></p></div>
  </section>

  <h2 class="section-title">Risorse</h2>
  <section class="card">
    <div class="mat gold">${icon('coin')}<span>Oro</span><b>${fmtNum(p.gold)}</b></div>
    <div class="mats">${mats}</div>
    <p class="muted small">I materiali serviranno per forgiare e potenziare (Fase 2).</p>
  </section>`;
}
