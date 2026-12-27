// Utilità DOM: escape, modali, toast, conferme
import { icon } from './icons.js';
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stack = [];
function paint(animate) {
  const root = document.getElementById('modal');
  if (!stack.length) { root.hidden = true; root.innerHTML = ''; if (!document.getElementById('battle')) document.body.classList.remove('modal-open'); return; }
  root.innerHTML = `<div class="modal-backdrop ${animate ? '' : 'no-anim'}">
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button class="modal-x" type="button" data-act="close-modal" aria-label="Chiudi">${icon('close')}</button>
      ${stack[stack.length - 1]}
    </div></div>`;
  root.hidden = false; document.body.classList.add('modal-open');
}
export function openModal(html) { stack.push(html); paint(stack.length === 1); }
export function replaceModal(html) {
  if (!stack.length) return openModal(html);
  const sheet = document.querySelector('.modal-sheet'); const y = sheet ? sheet.scrollTop : 0;
  stack[stack.length - 1] = html; paint(false);
  const next = document.querySelector('.modal-sheet'); if (next) next.scrollTop = y;
}
export function closeModal() { stack.pop(); paint(false); }
export function closeAllModals() { stack.length = 0; paint(false); }
export const modalDepth = () => stack.length;
export function toast(message, kind = 'info') {
  const el = document.createElement('div'); el.className = `toast ${kind}`; el.textContent = message;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3000);
}
export function confirmDialog({ title, text, confirmLabel = 'Conferma', danger = false }) {
  return new Promise((resolve) => {
    const dlg = document.createElement('div'); dlg.className = 'confirm-backdrop';
    dlg.innerHTML = `<div class="confirm-box" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3><p>${esc(text)}</p>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-confirm="no">Annulla</button>
      <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-confirm="yes">${esc(confirmLabel)}</button></div></div>`;
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-confirm]'); if (!b && e.target !== dlg) return;
      dlg.remove(); resolve(b ? b.dataset.confirm === 'yes' : false);
    });
    document.body.appendChild(dlg);
  });
}
