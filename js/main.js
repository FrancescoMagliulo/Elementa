// Punto di ingresso di Elementa
import { initState, installAutosave } from './core/state.js';
import { on } from './core/events.js';
import { render, tick, buildEmbers } from './ui/app.js';
import { handleClick, handleChange, handleInput } from './ui/actions.js';
import { registerSW } from './ui/pwa.js';
import { closeModal } from './ui/dom.js';
import { installTooltips } from './ui/tooltip.js';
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
