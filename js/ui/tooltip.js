// Tooltip: compare passando il mouse (PC) o toccando (telefono) su qualsiasi elemento con data-tip
let tip = null; let pinned = null; let shownAt = 0;
function place(el) {
  tip.style.left = '0px'; tip.style.top = '0px'; tip.hidden = false;
  const r = el.getBoundingClientRect(); const w = tip.offsetWidth; const h = tip.offsetHeight;
  const vw = document.documentElement.clientWidth;
  const left = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2));
  let top = r.top - h - 10; let below = false;
  if (top < 8) { top = r.bottom + 10; below = true; }
  tip.style.left = `${Math.round(left)}px`; tip.style.top = `${Math.round(top)}px`;
  tip.classList.toggle('below', below);
  tip.style.setProperty('--arrow-x', `${Math.round(Math.max(14, Math.min(w - 14, r.left + r.width / 2 - left)))}px`);
}
const safe = (s) => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
function show(el) {
  const title = el.dataset.tipTitle || '';
  tip.innerHTML = `${title ? `<b>${safe(title)}</b>` : ''}${(el.dataset.tip || '').split('\n').map((l) => `<p>${safe(l)}</p>`).join('')}`;
  place(el); shownAt = Date.now();
}
function hide() { if (!tip) return; tip.hidden = true; pinned = null; }
export function installTooltips() {
  tip = document.createElement('div'); tip.id = 'tooltip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  document.body.appendChild(tip);
  document.addEventListener('mouseover', (e) => {
    if (pinned) return;
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) show(el); else if (!tip.hidden) hide();
  });
  document.addEventListener('mouseout', (e) => {
    if (pinned) return;
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el && !el.contains(e.relatedTarget)) hide();
  });
  document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('focusout', () => { if (!pinned) hide(); });
  document.addEventListener('click', (e) => {   // telefono: un tocco apre, un altro tocco chiude
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { hide(); return; }
    if (pinned === el) { hide(); return; }
    pinned = el; show(el);
  });
  window.addEventListener('scroll', () => { if (Date.now() - shownAt > 400) hide(); }, { passive: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}
export const hideTooltip = hide;
