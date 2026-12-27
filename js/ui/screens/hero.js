// Schermata Eroe: profilo, equipaggiamento, statistiche, bonus e risorse
import { ELEMENTS } from '../../data/elements.js';
import { SUBCLASSES } from '../../data/classes.js';
import { SLOTS, STAT_ORDER, STAT_LABEL } from '../../data/items.js';
import { ZONES } from '../../data/missions.js';
import { computeStats, describeMods } from '../../systems/stats.js';
import { xpToNext, LEVEL_CAP } from '../../systems/progression.js';
import { fmtNum, fmtStat } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon, slotIcon, elementIcon, statIcon } from '../icons.js';

export function heroScreen(state) {
  const p = state.player;
  const el = ELEMENTS[p.element];
  const sub = SUBCLASSES[p.subclass];
  const { stats, mods, power } = computeStats(state);
  const need = p.level >= LEVEL_CAP ? 0 : xpToNext(p.level);
  const pct = need ? Math.min(100, (p.xp / need) * 100) : 100;

  const doll = SLOTS.map((s) => {
    const it = state.equipped[s.id];
    return `<button type="button" class="doll-slot ${it ? `r-${it.rarity}` : 'empty'} ${it && ['epico', 'leggendario', 'mitico'].includes(it.rarity) ? 'glow' : ''}" data-act="slot" data-slot="${s.id}">
      <span class="tile-ico">${slotIcon(s.id)}</span>
      <span class="doll-name">${s.name}</span>
      <small>${it ? `Liv. ${it.ilvl}` : 'vuoto'}</small>
    </button>`;
  }).join('');

  const statRows = STAT_ORDER.map((k) => `
    <div class="stat"><span class="stat-name">${statIcon(k)} ${STAT_LABEL[k]}</span><b>${fmtStat(k, stats[k])}</b></div>`).join('');

  const modLines = describeMods(mods);

  const mats = ZONES.map((z) => {
    const n = p.materials[z.material.id] || 0;
    return `<div class="mat ${n ? '' : 'zero'}">${icon('gem')}<span>${z.material.name}</span><b>${fmtNum(n)}</b></div>`;
  }).join('');

  return `
  <section class="card hero-card el-${el.id}">
    <div class="emblem el-${el.id}">${elementIcon(el.id)}</div>
    <div class="hero-info">
      <h1 class="hero-name">${esc(p.name)}</h1>
      <div class="hero-sub">${el.name} · ${sub.name}</div>
      <div class="lvl-row"><span class="lvl">Livello ${p.level}</span>
        <span class="muted">${need ? `${fmtNum(p.xp)} / ${fmtNum(need)} XP` : 'Livello massimo'}</span></div>
      <div class="bar xp"><i style="width:${pct}%"></i></div>
    </div>
    <div class="power-badge"><small>Potenza</small><b>${fmtNum(power)}</b></div>
  </section>

  <h2 class="section-title">Equipaggiamento</h2>
  <section class="paperdoll">${doll}</section>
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
