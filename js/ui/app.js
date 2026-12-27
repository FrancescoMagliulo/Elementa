// Guscio dell'app: disegna schermate, barra superiore, navigazione e aggiorna i timer
import { getState, hasCharacter } from '../core/state.js';
import { ELEMENTS } from '../data/elements.js';
import { lookOf, lookFace, auraColor } from '../data/appearance.js';
import { fmtNum } from '../core/format.js';
import { slotStatus, claimableCount } from '../systems/missions.js';
import { ui } from './uistate.js';
import { icon } from './icons.js';
import { esc } from './dom.js';
import { createScreen } from './screens/create.js';
import { heroScreen } from './screens/hero.js';
import { missionsScreen, timeText } from './screens/missions.js';
import { inventoryScreen } from './screens/inventory.js';
import { moreScreen } from './screens/more.js';

const SCREENS = { hero: heroScreen, missions: missionsScreen, inventory: inventoryScreen, more: moreScreen };
const TABS = [
  { id: 'hero', label: 'Eroe', icon: 'hero' },
  { id: 'missions', label: 'Missioni', icon: 'missions' },
  { id: 'inventory', label: 'Zaino', icon: 'bag' },
  { id: 'more', label: 'Altro', icon: 'more' },
];

const $ = (id) => document.getElementById(id);

export function render({ resetScroll = false } = {}) {
  const top = $('topbar');
  const screen = $('screen');
  const nav = $('nav');
  const y = window.scrollY;

  if (!hasCharacter()) {
    document.body.dataset.mode = 'create';
    document.body.dataset.el = ui.create.element || '';
    top.hidden = true;
    nav.hidden = true;
    screen.innerHTML = createScreen();
  } else {
    const state = getState();
    const p = state.player;
    const el = ELEMENTS[p.element];
    document.body.dataset.mode = 'game';
    document.body.dataset.el = p.element;
    top.hidden = false;
    nav.hidden = false;
    top.innerHTML = `
      <div class="tb-id"><img class="tb-face" src="${lookFace(lookOf(p).id)}" alt="" style="--aura:${auraColor(p)}">
        <b>${esc(p.name)}</b><span class="tb-lv">Liv. ${p.level}</span>
        ${state.settings.timeScale > 1 ? `<span class="tb-test">×${state.settings.timeScale}</span>` : ''}</div>
      <div class="tb-gold">${icon('coin')} <b>${fmtNum(p.gold)}</b></div>`;
    screen.innerHTML = (SCREENS[ui.tab] || heroScreen)(state);
    const badge = claimableCount(state);
    nav.innerHTML = TABS.map((t) => `
      <button type="button" class="nav-btn ${ui.tab === t.id ? 'active' : ''}" data-act="tab" data-tab="${t.id}">
        ${icon(t.icon)}<span>${t.label}</span>
        ${t.id === 'missions' ? `<i class="badge" id="nav-badge" ${badge ? '' : 'hidden'}>${badge}</i>` : ''}
      </button>`).join('');
  }
  window.scrollTo(0, resetScroll ? 0 : y);
}

// Aggiornamento leggero ogni secondo: barre, conti alla rovescia, badge
export function tick() {
  if (!hasCharacter()) return;
  const state = getState();
  const now = Date.now();
  let needRender = false;

  if (ui.tab === 'missions') {
    document.querySelectorAll('.slot[data-slot]').forEach((card) => {
      const slot = state.missions.find((m) => m.id === card.dataset.slot);
      if (!slot) { needRender = true; return; }
      const st = slotStatus(slot, state, now);
      if (String(st.claimable ? 1 : 0) !== card.dataset.ready || String(st.cycles) !== card.dataset.cycles) {
        needRender = true;
        return;
      }
      const bar = card.querySelector('[data-role="bar"]');
      const time = card.querySelector('[data-role="time"]');
      if (bar) bar.style.width = `${(st.pct * 100).toFixed(1)}%`;
      if (time) time.textContent = timeText(slot, st);
    });
  }

  const badge = document.getElementById('nav-badge');
  if (badge) {
    const n = claimableCount(state, now);
    badge.hidden = !n;
    badge.textContent = n;
  }
  if (needRender) render();
}

// Scintille di sfondo (puramente decorative)
export function buildEmbers() {
  const wrap = $('embers');
  if (!wrap) return;
  let html = '';
  for (let i = 0; i < 18; i++) {
    const left = Math.random() * 100;
    const size = 2 + Math.random() * 3;
    const dur = 9 + Math.random() * 12;
    const delay = -Math.random() * 20;
    html += `<span style="left:${left.toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"></span>`;
  }
  wrap.innerHTML = html;
}
