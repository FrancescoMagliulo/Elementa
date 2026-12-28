// Guscio dell'app: disegna schermate, barra superiore, navigazione e aggiorna i timer
import { getState, hasCharacter } from '../core/state.js';
import { lookOf, lookFace, auraColor } from '../data/appearance.js';
import { fmtNum, fmtDuration } from '../core/format.js';
import { slotStatus, claimableCount } from '../systems/missions.js';
import { craftStatus } from '../systems/forge.js';
import { readyDigs, digStatus } from '../systems/mine.js';
import { fmtDuration as fmtDur2 } from '../core/format.js';
import { ensureDaily } from '../systems/feats.js';
import { hatchStatus } from '../systems/mounts.js';
import { freePoints, sumAlloc } from '../systems/allocation.js';
import { ui } from './uistate.js';
import { icon } from './icons.js';
import { esc } from './dom.js';
import { hideTooltip } from './tooltip.js';
import { createScreen } from './screens/create.js';
import { heroScreen } from './screens/hero.js';
import { missionsScreen, timeText } from './screens/missions.js';
import { forgeScreen } from './screens/forge.js';
import { inventoryScreen } from './screens/inventory.js';
import { moreScreen, moreBadge } from './screens/more.js';
import { mountBadge } from './screens/hero.js';
import { ascBadge, ascCount } from './components.js';
import { roman } from '../data/prestige.js';
const SCREENS = { hero: heroScreen, missions: missionsScreen, forge: forgeScreen, inventory: inventoryScreen, more: moreScreen };
const TABS = [{ id: 'hero', label: 'Eroe', icon: 'hero' }, { id: 'missions', label: 'Missioni', icon: 'missions' }, { id: 'forge', label: 'Forgia', icon: 'forge' },
  { id: 'inventory', label: 'Zaino', icon: 'bag' }, { id: 'more', label: 'Altro', icon: 'more' }];
const $ = (id) => document.getElementById(id);
export function render({ resetScroll = false } = {}) {
  const top = $('topbar'); const screen = $('screen'); const nav = $('nav'); const y = window.scrollY;
  hideTooltip();
  if (!hasCharacter()) {
    document.body.dataset.mode = 'create'; document.body.dataset.el = ui.create.element || '';
    top.hidden = true; nav.hidden = true; screen.innerHTML = createScreen();
  } else {
    const state = getState(); const p = state.player; ensureDaily(state);
    document.body.dataset.mode = 'game'; document.body.dataset.el = p.element; top.hidden = false; nav.hidden = false;
    top.innerHTML = `<div class="tb-id"><img class="tb-face" src="${lookFace(lookOf(p).id)}" alt="" style="--aura:${auraColor(p)}">
      <b>${esc(p.name)}</b>${ascBadge(state, 24, 'tb-asc')}<span class="tb-lv">Liv. ${p.level}${ascCount(state) ? ` <em class="tb-ar">★ ${roman(ascCount(state))}</em>` : ''}</span>${state.settings.timeScale > 1 ? `<button type="button" class="tb-test" data-act="goto-settings" title="Velocità test">×${state.settings.timeScale}</button>` : ''}</div>
      <div class="tb-gold">${icon('coin')} <b>${fmtNum(p.gold)}</b></div>`;
    screen.innerHTML = (SCREENS[ui.tab] || heroScreen)(state);
    const claimable = claimableCount(state); const points = Math.max(0, freePoints(p) - sumAlloc(ui.draft));
    const fj = craftStatus(state); const mb = moreBadge(state);
    nav.innerHTML = TABS.map((t) => {
      let badge = '';
      if (t.id === 'missions') badge = `<i class="badge" id="nav-badge" ${claimable ? '' : 'hidden'}>${claimable}</i>`;
      if (t.id === 'hero' && (points > 0 || mountBadge(state) > 0)) badge = `<i class="badge pts" id="nav-badge-hero">${points > 0 ? points : mountBadge(state)}</i>`;
      const rd = readyDigs(state); if (t.id === 'forge' && ((fj && fj.ready) || rd > 0)) badge = `<i class="badge pts" id="nav-badge-forge">${rd > 0 ? rd : '✓'}</i>`;
      if (t.id === 'more' && mb > 0) badge = `<i class="badge pts" id="nav-badge-more">${mb}</i>`;
      return `<button type="button" class="nav-btn ${ui.tab === t.id ? 'active' : ''}" data-act="tab" data-tab="${t.id}">${icon(t.icon)}<span>${t.label}</span>${badge}</button>`;
    }).join('');
  }
  window.scrollTo(0, resetScroll ? 0 : y);
}
export function tick() {
  if (!hasCharacter()) return;
  const state = getState(); const now = Date.now(); let needRender = false;
  if (ui.tab === 'missions') {
    document.querySelectorAll('.slot[data-slot]').forEach((card) => {
      const slot = state.missions.find((m) => m.id === card.dataset.slot);
      if (!slot) { needRender = true; return; }
      const st = slotStatus(slot, state, now);
      if (String(st.claimable ? 1 : 0) !== card.dataset.ready || String(st.cycles) !== card.dataset.cycles) { needRender = true; return; }
      const bar = card.querySelector('[data-role="bar"]'); const time = card.querySelector('[data-role="time"]');
      if (bar) bar.style.width = `${(st.pct * 100).toFixed(1)}%`; if (time) time.textContent = timeText(slot, st);
    });
    document.querySelectorAll('[data-until]').forEach((e) => {
      const left = Number(e.dataset.until) - now; if (left <= 0) needRender = true; else e.textContent = fmtDuration(left);
    });
  }
  if (ui.tab === 'forge') {
    const fj = craftStatus(state, now); const card = document.querySelector('.craft.job');
    if (card) {
      if (!fj || (fj.ready ? '1' : '0') !== card.dataset.ready) needRender = true;
      else {
        const bar = card.querySelector('[data-role="forge-bar"]'); const time = card.querySelector('[data-role="forge-time"]');
        if (bar) bar.style.width = `${(fj.pct * 100).toFixed(1)}%`; if (time) time.textContent = fj.ready ? 'Pronto!' : `Pronto tra ${fmtDuration(fj.remaining)}`;
      }
    } else if (fj) needRender = true;
  }
  if (ui.tab === 'hero' && ui.hTab === 'mount') {
    document.querySelectorAll('[data-role="hatch"]').forEach((bar) => {
      const h = hatchStatus(state, bar.dataset.el); if (!h) { needRender = true; return; }
      if (h.ready) { needRender = true; return; }
      bar.style.width = `${h.pct * 100}%`; const t = document.querySelector(`[data-role="hatch-t"][data-el="${bar.dataset.el}"]`); if (t) t.textContent = `Si schiude tra ${fmtDuration(h.remaining)}`;
    });
  }
  const badge = document.getElementById('nav-badge');
  if (badge) { const n = claimableCount(state, now); badge.hidden = !n; badge.textContent = n; }
  if (ui.tab === 'forge' && ui.fTab === 'mine') {
    document.querySelectorAll('[data-dig]').forEach((card) => {
      const d = (state.mine.digs || []).find((x) => x.id === card.dataset.dig); if (!d) { needRender = true; return; }
      const s = digStatus(d, now); if (String(s.ready ? 1 : 0) !== card.dataset.ready) { needRender = true; return; }
      const bar = card.querySelector('[data-role="dig-bar"]'); const time = card.querySelector('[data-role="dig-time"]');
      if (bar) bar.style.width = `${(s.pct * 100).toFixed(1)}%`; if (time) time.textContent = s.ready ? 'Scavo finito!' : `Finisce tra ${fmtDur2(s.remaining)}`;
    });
  }
  const fb = document.getElementById('nav-badge-forge'); const fjs = craftStatus(state, now);
  if (!!fb !== !!((fjs && fjs.ready) || readyDigs(state, now) > 0)) needRender = true;
  if (needRender && !document.getElementById('battle')) render();
}
export function buildEmbers() {
  const wrap = $('embers'); if (!wrap) return; let html = '';
  for (let i = 0; i < 18; i++) {
    const size = 2 + Math.random() * 3;
    html += `<span style="left:${(Math.random() * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;animation-duration:${(9 + Math.random() * 12).toFixed(1)}s;animation-delay:${(-Math.random() * 20).toFixed(1)}s"></span>`;
  }
  wrap.innerHTML = html;
}
