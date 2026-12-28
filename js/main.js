// Punto di ingresso di Elementa
import { initState, installAutosave } from './core/state.js';
import { on, emit } from './core/events.js';
import { render, tick, buildEmbers } from './ui/app.js';
import { handleClick, handleChange, handleInput } from './ui/actions.js';
import { registerSW } from './ui/pwa.js';
import { closeModal } from './ui/dom.js';
import { installTooltips } from './ui/tooltip.js';
import { ui } from './ui/uistate.js';
import { getState, hasCharacter } from './core/state.js';
function boot() { initState(); installAutosave(); buildEmbers(); installTooltips(); render(); }
try { boot(); if (window.__elementaBoot) window.__elementaBoot.ok = true; }
catch (e) { console.error('[boot]', e); if (window.__elementaFail) window.__elementaFail(String((e && e.stack) || e)); }
on('change', () => render());
on('ui:render', (opts) => render(opts || {}));
document.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-backdrop')) { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  handleClick(el.dataset.act, el);
});
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el) handleChange(el.dataset.change, el); });
document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el) handleInput(el.dataset.input, el); });
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); render(); } });
registerSW();
// Scorri a destra o a sinistra nella schermata Eroe per passare dall'eroe ai suoi compagni
let touch = null;
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; touch = (e.target.closest('input,select,textarea,.filter-row,.modal-sheet,#battle')) ? null : { x: t.clientX, y: t.clientY, at: Date.now() }; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!touch || !hasCharacter() || ui.tab !== 'hero') { touch = null; return; }
  const t = e.changedTouches[0]; const dx = t.clientX - touch.x; const dy = t.clientY - touch.y; const dt = Date.now() - touch.at; touch = null;
  const total = 1 + getState().team.owned.length; if (total < 2) return;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 700) return;
  ui.charIdx = (ui.charIdx + (dx < 0 ? 1 : -1) + total) % total; emit('ui:render', { resetScroll: false });
}, { passive: true });
