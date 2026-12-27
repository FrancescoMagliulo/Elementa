// Schermata Missioni: slot attivi, zone, avvio e riscossione
import { ZONES, ZONE_MAP, TYPE_MAP, MISSION_TYPES, BASE_OFFLINE_CAP_H } from '../../data/missions.js';
import { computeStats, offlineCapMs } from '../../systems/stats.js';
import { missionSlotCount, NEXT_SLOT_LEVELS } from '../../systems/progression.js';
import { slotStatus, missionDurationMs, previewRewards, freeSlots } from '../../systems/missions.js';
import { RARITY_MAP } from '../../data/items.js';
import { fmtDuration, fmtMinutes, fmtNum } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
import { itemTile } from '../components.js';

export function timeText(slot, st) {
  if (!slot.repeat) return st.claimable ? 'Completata!' : `Termina tra ${fmtDuration(st.remaining)}`;
  if (st.claimable) {
    const base = `${st.cycles} ${st.cycles === 1 ? 'ciclo pronto' : 'cicli pronti'}`;
    return st.isCapped ? `${base} · limite offline raggiunto` : `${base} · prossimo tra ${fmtDuration(st.remaining)}`;
  }
  return `Prossimo ciclo tra ${fmtDuration(st.remaining)}`;
}

function slotCard(slot, state, now) {
  const zone = ZONE_MAP[slot.zone];
  const type = TYPE_MAP[slot.type];
  const st = slotStatus(slot, state, now);
  return `
  <div class="card slot ${st.claimable ? 'ready' : ''}" data-slot="${slot.id}" data-ready="${st.claimable ? 1 : 0}" data-cycles="${st.cycles}">
    <div class="slot-top">
      <div><b>${type.name}</b><small>${zone.name} · ${fmtDuration(slot.dur)}</small></div>
      <label class="switch" title="Ripete la missione finché non torni (max ${BASE_OFFLINE_CAP_H}h)">
        <input type="checkbox" data-change="repeat" data-id="${slot.id}" ${slot.repeat ? 'checked' : ''}>
        <span class="knob"></span><span class="switch-label">${icon('repeat')} Ripeti</span>
      </label>
    </div>
    <div class="bar"><i data-role="bar" style="width:${(st.pct * 100).toFixed(1)}%"></i></div>
    <div class="slot-bottom">
      <span class="time" data-role="time">${timeText(slot, st)}</span>
      <div class="btn-row">
        ${st.claimable ? `<button type="button" class="btn btn-primary btn-sm" data-act="claim" data-id="${slot.id}">Riscuoti${st.cycles > 1 ? ` ×${st.cycles}` : ''}</button>` : ''}
        <button type="button" class="btn btn-ghost btn-sm" data-act="cancel" data-id="${slot.id}">Annulla</button>
      </div>
    </div>
  </div>`;
}

function testBar(state) {
  const ts = state.settings.timeScale;
  const opt = (v, label) => `<option value="${v}" ${ts === v ? 'selected' : ''}>${label}</option>`;
  return `
  <div class="testbar ${ts > 1 ? 'on' : ''}">
    <label>${icon('clock')} Velocità test
      <select data-change="timescale">${opt(1, '×1 (normale)')}${opt(10, '×10')}${opt(60, '×60')}${opt(600, '×600')}</select>
    </label>
    <button type="button" class="btn btn-ghost btn-sm" data-act="finish-all" ${state.missions.length ? '' : 'disabled'}>Completa subito</button>
  </div>`;
}

export function missionsScreen(state) {
  const now = Date.now();
  const p = state.player;
  const { mods } = computeStats(state);
  const total = missionSlotCount(p);
  const free = freeSlots(state);
  const zone = ZONE_MAP[ui.zone] || ZONES[0];

  const active = state.missions.map((m) => slotCard(m, state, now)).join('');
  const empties = Array.from({ length: Math.max(0, free) }, () =>
    '<div class="card slot empty-slot"><span class="muted">Slot libero · scegli una missione qui sotto</span></div>').join('');
  const nextLv = NEXT_SLOT_LEVELS.find((l) => p.level < l);
  const lockedNote = nextLv ? `<p class="hint">Un nuovo slot missione si sblocca al livello ${nextLv}.</p>` : '';

  const zoneChips = ZONES.map((z) => {
    const locked = p.level < z.minLv;
    return `<button type="button" class="zone-chip ${z.id === zone.id ? 'selected' : ''} ${locked ? 'locked' : ''}" data-act="zone" data-zone="${z.id}">
      ${locked ? icon('lock') : ''}<span>${z.id}</span></button>`;
  }).join('');

  const zoneLocked = p.level < zone.minLv;
  const cards = MISSION_TYPES.map((t) => {
    const r = previewRewards(zone, t, mods);
    const dur = missionDurationMs(t, mods, 1) / 60000;
    const disabled = zoneLocked || free <= 0;
    const reason = zoneLocked ? `Livello ${zone.minLv}` : free <= 0 ? 'Slot pieni' : 'Avvia';
    const guarantee = t.guarantee ? `<span class="chip r-${t.guarantee}">Garantito: ${RARITY_MAP[t.guarantee].name}+</span>` : '';
    return `
    <div class="card mission">
      <div class="mission-head">
        <div><b>${t.name}</b><small>${icon('clock')} ${fmtMinutes(dur)}${mods.timeRed ? ` <em>(-${mods.timeRed}%)</em>` : ''}</small></div>
        <button type="button" class="btn btn-primary btn-sm" data-act="start" data-zone="${zone.id}" data-type="${t.id}" ${disabled ? 'disabled' : ''}>${reason}</button>
      </div>
      <div class="reward-row">
        <span>XP <b>${fmtNum(r.xp)}</b></span>
        <span>${icon('coin')} <b>${fmtNum(r.gold)}</b></span>
        <span>${icon('gem')} <b>${r.matLo === r.matHi ? r.matLo : `${r.matLo}-${r.matHi}`}</b></span>
        <span>${icon('bag')} <b>${r.rolls}</b> tiri</span>
      </div>
      ${guarantee}
    </div>`;
  }).join('');

  return `
  ${testBar(state)}
  <h2 class="section-title">Missioni attive <span class="count">${state.missions.length}/${total}</span></h2>
  ${active}${empties}${lockedNote}
  <p class="hint">Con <b>Ripeti</b> la missione continua anche mentre sei via, fino a ${fmtDuration(offlineCapMs(mods)).replace(/ 00m/, '')} di progressi offline.</p>

  <h2 class="section-title">Zone</h2>
  <div class="zone-chips">${zoneChips}</div>
  <section class="zone-banner" style="--z1:${zone.colors[0]};--z2:${zone.colors[1]}">
    <h3>${esc(zone.name)}</h3>
    <p>${esc(zone.desc)}</p>
    <div class="zone-meta">
      <span>Livelli ${zone.minLv}-${zone.maxLv}</span>
      <span>${icon('gem')} ${esc(zone.material.name)}</span>
    </div>
    ${zoneLocked ? `<p class="warn">${icon('lock')} Raggiungi il livello ${zone.minLv} per entrare.</p>` : ''}
    <p class="muted small">Boss di zona: ${esc(zone.boss)} (in arrivo)</p>
  </section>
  ${cards}`;
}

// Riepilogo dopo la riscossione
export function claimResultHtml(res) {
  const zone = ZONE_MAP[res.zoneId];
  const type = TYPE_MAP[res.typeId];
  const unlocks = [];
  for (const l of NEXT_SLOT_LEVELS) if (res.levelFrom < l && res.levelTo >= l) unlocks.push('Nuovo slot missione sbloccato!');
  for (const z of ZONES) if (res.levelFrom < z.minLv && res.levelTo >= z.minLv) unlocks.push(`Nuova zona: ${z.name}`);

  const shown = res.items.slice(0, 15);
  const more = res.items.length - shown.length;

  return `
  <h3 class="center">Missione completata</h3>
  <p class="muted center">${esc(type.name)} · ${esc(zone.name)}${res.cycles > 1 ? ` · ${res.cycles} cicli` : ''}${res.offlineCycles ? ` (${res.offlineCycles} mentre eri via)` : ''}</p>
  ${res.levelUps ? `<div class="levelup">Livello ${res.levelTo}!</div>` : ''}
  ${unlocks.map((u) => `<div class="unlock">${esc(u)}</div>`).join('')}
  <div class="reward-big">
    <div><small>Esperienza</small><b>+${fmtNum(res.xp)}</b></div>
    <div><small>Oro</small><b>+${fmtNum(res.gold)}</b></div>
    <div><small>${esc(res.materialName)}</small><b>+${fmtNum(res.mats)}</b></div>
  </div>
  ${res.events.length ? `<ul class="events">${res.events.map((e) => `<li>${esc(e)}</li>`).join('')}${res.eventCount > res.events.length ? `<li>…e altri ${res.eventCount - res.events.length} eventi</li>` : ''}</ul>` : ''}
  ${res.items.length ? `<h4 class="sub">Bottino (${res.items.length})</h4>
    <div class="loot-grid">${shown.map((it, i) => `<div class="loot-in" style="animation-delay:${Math.min(i, 14) * 70}ms">${itemTile(it)}</div>`).join('')}</div>
    ${more > 0 ? `<p class="muted small center">…e altri ${more} oggetti nello zaino</p>` : ''}`
    : '<p class="muted center">Nessun oggetto questa volta.</p>'}
  ${res.sold.count ? `<p class="warn small center">Zaino pieno: ${res.sold.count} oggetti venduti automaticamente per ${fmtNum(res.sold.gold)} oro.</p>` : ''}
  <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
}
