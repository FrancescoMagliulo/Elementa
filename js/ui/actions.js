// Tutte le azioni dell'interfaccia (click, cambi, input)
import { getState, mutate, session, createCharacter, resetGame, replaceState } from '../core/state.js';
import { emit } from '../core/events.js';
import { exportSave, parseImport } from '../core/storage.js';
import { RARITY_MAP, INVENTORY_CAP } from '../data/items.js';
import { ZONE_MAP } from '../data/missions.js';
import { STAT_KEYS } from '../data/stats.js';
import { looksOf, LOOK_MAP, AURA_MAP, TITLES } from '../data/appearance.js';
import { subclassesOf } from '../data/classes.js';
import { startMission, claimMission, cancelMission, slotStatus, rescaleMissions } from '../systems/missions.js';
import { sellValue } from '../systems/progression.js';
import { emptyAlloc, availablePoints, sumAlloc, suggestDistribution, addToDraft, respecCost } from '../systems/allocation.js';
import { fmtNum } from '../core/format.js';
import { ui, freshCreate } from './uistate.js';
import { openModal, closeModal, closeAllModals, replaceModal, toast, confirmDialog } from './dom.js';
import { findItem, itemModalHtml, slotModalHtml } from './components.js';
import { claimResultHtml } from './screens/missions.js';
import { bulkModalHtml, bulkCandidates } from './screens/inventory.js';
import { customizeModalHtml } from './screens/customize.js';
import { NAME_RE } from './screens/create.js';
import { applyUpdate, checkForUpdate } from './pwa.js';
import { hideTooltip } from './tooltip.js';
const render = (opts) => emit('ui:render', opts);
export async function handleClick(act, el) {
  const state = getState(); const id = el.dataset.id;
  switch (act) {
    case 'tab': ui.tab = el.dataset.tab; hideTooltip(); render({ resetScroll: true }); break;
    case 'close-modal': closeModal(); break;
    case 'update-now': applyUpdate(); break;
    case 'check-update': {
      const r = await checkForUpdate();
      toast(r === 'latest' ? 'Hai già la versione più recente.' : r === 'available' ? 'Nuova versione pronta!' : r === 'installing' ? 'Download in corso…' : 'Controllo non disponibile ora.');
      break;
    }
    // ---------- creazione ----------
    case 'create-element':
      ui.create.element = id;
      if (!subclassesOf(id).some((s) => s.id === ui.create.subclass)) ui.create.subclass = null;
      if (!looksOf(id).some((l) => l.id === ui.create.look)) ui.create.look = looksOf(id)[0].id;
      render(); break;
    case 'create-sub': ui.create.subclass = id; render(); break;
    case 'create-look': ui.create.look = id; render(); break;
    case 'create-aura': ui.create.aura = id; render(); break;
    case 'create-start': {
      const c = ui.create;
      if (!NAME_RE.test(c.name.trim()) || !c.element || !c.subclass || !c.look) return;
      createCharacter({ name: c.name.trim(), element: c.element, subclass: c.subclass, look: c.look, aura: c.aura, title: c.title });
      ui.create = freshCreate(); ui.draft = emptyAlloc(); ui.tab = 'hero';
      render({ resetScroll: true }); toast('Il tuo viaggio ha inizio!', 'good'); break;
    }
    // ---------- personalizzazione ----------
    case 'customize': openModal(customizeModalHtml(state)); break;
    case 'custom-look': if (LOOK_MAP[id]) { mutate((s) => { s.player.look = id; }); replaceModal(customizeModalHtml(getState())); } break;
    case 'custom-aura': if (AURA_MAP[id]) { mutate((s) => { s.player.aura = id; }); replaceModal(customizeModalHtml(getState())); } break;
    // ---------- punti statistica ----------
    case 'goto-alloc': { const t = document.getElementById('alloc'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'stat-add': {
      const k = el.dataset.stat; if (!STAT_KEYS.includes(k)) break;
      ui.draft = addToDraft(state, ui.draft, k, Number(el.dataset.n) || 1, availablePoints(state.player)); render(); break;
    }
    case 'stat-sub': {
      const k = el.dataset.stat;
      if (STAT_KEYS.includes(k) && ui.draft[k] > 0) ui.draft = { ...ui.draft, [k]: ui.draft[k] - 1 };
      render(); break;
    }
    case 'stat-clear': ui.draft = emptyAlloc(); render(); break;
    case 'stat-suggest': {
      const left = availablePoints(state.player) - sumAlloc(ui.draft);
      if (left > 0) ui.draft = suggestDistribution(state, left, ui.draft);
      render(); break;
    }
    case 'stat-confirm': {
      const total = sumAlloc(ui.draft);
      if (!total || total > availablePoints(state.player)) { ui.draft = emptyAlloc(); render(); break; }
      const draft = ui.draft;
      mutate((s) => { for (const k of STAT_KEYS) s.player.alloc[k] = (s.player.alloc[k] || 0) + (draft[k] || 0); });
      ui.draft = emptyAlloc(); toast(`${total} punti assegnati`, 'good'); break;
    }
    case 'stat-respec': {
      const cost = respecCost(state.player);
      if (state.player.gold < cost) { toast(`Servono ${fmtNum(cost)} oro.`, 'bad'); break; }
      const ok = await confirmDialog({ title: 'Azzerare i punti statistica?',
        text: cost ? `Tutti i punti tornano disponibili per ridistribuirli. Costo: ${fmtNum(cost)} oro.`
          : 'Tutti i punti tornano disponibili per ridistribuirli. Questa volta è gratis; le prossime costeranno oro.', confirmLabel: 'Azzera' });
      if (!ok) break;
      mutate((s) => { s.player.gold -= cost; s.player.alloc = emptyAlloc(); s.player.respecFree = false; });
      ui.draft = emptyAlloc(); toast('Punti azzerati: ridistribuiscili!', 'good'); break;
    }
    // ---------- oggetti ----------
    case 'slot': openModal(slotModalHtml(state, el.dataset.slot)); break;
    case 'item': {
      const found = findItem(state, id);
      if (!found) { toast('Oggetto non più disponibile.'); break; }
      if (found.item.isNew) mutate(() => { found.item.isNew = false; });
      openModal(itemModalHtml(getState(), found.item, found.where)); break;
    }
    case 'equip': {
      let name = '';
      mutate((s) => {
        const idx = s.bag.findIndex((i) => i.id === id); if (idx < 0) return;
        const item = s.bag[idx]; const old = s.equipped[item.slot];
        s.bag.splice(idx, 1); if (old) s.bag.push(old); s.equipped[item.slot] = item; name = item.name;
      });
      closeAllModals(); if (name) toast(`${name} equipaggiato`, 'good'); break;
    }
    case 'unequip': {
      if (state.bag.length >= INVENTORY_CAP) { toast('Zaino pieno.', 'bad'); break; }
      mutate((s) => { const it = s.equipped[el.dataset.slot]; if (!it) return; delete s.equipped[el.dataset.slot]; s.bag.push(it); });
      closeAllModals(); break;
    }
    case 'lock': {
      const f = findItem(state, id); if (!f) break;
      mutate(() => { f.item.locked = !f.item.locked; }); replaceModal(itemModalHtml(getState(), f.item, f.where)); break;
    }
    case 'sell': {
      const f = findItem(state, id); if (!f || f.where !== 'bag' || f.item.locked) break;
      const value = sellValue(f.item);
      if (RARITY_MAP[f.item.rarity].index >= 3) {
        const ok = await confirmDialog({ title: 'Vendere questo oggetto?',
          text: `${f.item.name} (${RARITY_MAP[f.item.rarity].name}) verrà venduto per ${fmtNum(value)} oro.`, confirmLabel: 'Vendi', danger: true });
        if (!ok) break;
      }
      mutate((s) => { const idx = s.bag.findIndex((i) => i.id === id); if (idx < 0) return; s.bag.splice(idx, 1); s.player.gold += value; });
      closeAllModals(); toast(`Venduto per ${fmtNum(value)} oro`, 'good'); break;
    }
    case 'filter': ui.filter = el.dataset.filter; render(); break;
    case 'bulk-open': openModal(bulkModalHtml(state)); break;
    case 'bulk-sell': {
      const list = bulkCandidates(state, Number(el.dataset.max)); if (!list.length) break;
      const total = list.reduce((s, i) => s + sellValue(i), 0); const ids = new Set(list.map((i) => i.id));
      mutate((s) => { s.bag = s.bag.filter((i) => !ids.has(i.id)); s.player.gold += total; });
      closeAllModals(); toast(`${list.length} oggetti venduti per ${fmtNum(total)} oro`, 'good'); break;
    }
    // ---------- missioni ----------
    case 'zone': ui.zone = Number(el.dataset.zone); render(); break;
    case 'start': {
      const slot = mutate((s) => startMission(s, Number(el.dataset.zone), el.dataset.type));
      if (slot) toast(`${ZONE_MAP[slot.zone].name}: missione avviata`, 'good'); else toast('Impossibile avviare la missione.', 'bad'); break;
    }
    case 'claim': { const res = mutate((s) => claimMission(s, id, Date.now(), session.start)); if (res) openModal(claimResultHtml(res)); break; }
    case 'cancel': {
      const ok = await confirmDialog({ title: 'Annullare la missione?', text: 'Perderai i progressi e le ricompense di questa missione.', confirmLabel: 'Annulla missione', danger: true });
      if (ok) mutate((s) => cancelMission(s, id)); break;
    }
    case 'finish-all': mutate((s) => { s.missions.forEach((m) => { m.start = Date.now() - m.dur; }); }); toast('Missioni completate!', 'good'); break;
    // ---------- altro ----------
    case 'export': {
      const blob = new Blob([exportSave(state)], { type: 'application/json' }); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `elementa-salvataggio-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
    }
    case 'reset': {
      const ok = await confirmDialog({ title: 'Cancellare tutto?', text: 'Il personaggio e tutti i progressi su questo dispositivo andranno persi.', confirmLabel: 'Cancella tutto', danger: true });
      if (ok) { resetGame(); ui.tab = 'hero'; ui.draft = emptyAlloc(); render({ resetScroll: true }); } break;
    }
    default: break;
  }
}
export function handleChange(kind, el) {
  const state = getState();
  switch (kind) {
    case 'sort': ui.sort = el.value; render(); break;
    case 'repeat': {
      const slot = state.missions.find((m) => m.id === el.dataset.id); if (!slot) break;
      if (!el.checked && slotStatus(slot, state).cycles > 1) { toast('Riscuoti prima i cicli pronti.', 'bad'); render(); break; }
      mutate(() => { slot.repeat = el.checked; }); break;
    }
    case 'timescale': {
      const next = Number(el.value) || 1;
      mutate((s) => { const prev = s.settings.timeScale || 1; rescaleMissions(s, prev, next); s.settings.timeScale = next; });
      toast(next === 1 ? 'Velocità normale' : `Velocità ×${next}: vale anche per le missioni in corso`, 'good'); break;
    }
    case 'create-title': ui.create.title = el.value; render(); break;
    case 'create-name': render(); break;
    case 'custom-title': if (TITLES.includes(el.value)) { mutate((s) => { s.player.title = el.value; }); replaceModal(customizeModalHtml(getState())); } break;
    case 'custom-name': {
      const name = el.value.trim();
      if (!NAME_RE.test(name)) { toast('Nome non valido: 3-16 caratteri tra lettere, numeri, spazi e apostrofi.', 'bad'); el.value = state.player.name; break; }
      mutate((s) => { s.player.name = name; }); toast('Nome aggiornato', 'good'); break;
    }
    case 'import': {
      const file = el.files && el.files[0]; if (!file) break;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = parseImport(String(reader.result));
          const ok = await confirmDialog({ title: 'Importare il salvataggio?', text: 'Sostituirà il personaggio attuale su questo dispositivo.', confirmLabel: 'Importa' });
          if (ok) { ui.draft = emptyAlloc(); replaceState(data); toast('Salvataggio importato.', 'good'); }
        } catch (e) { toast('File non valido.', 'bad'); }
      };
      reader.readAsText(file); el.value = ''; break;
    }
    default: break;
  }
}
export function handleInput(kind, el) {
  if (kind !== 'create-name') return;
  ui.create.name = el.value;
  const btn = document.querySelector('[data-act="create-start"]'); if (!btn) return;
  const c = ui.create; const ready = NAME_RE.test(el.value.trim()) && c.element && c.subclass && c.look;
  btn.disabled = !ready; btn.textContent = ready ? `Inizia l'avventura come ${el.value.trim()}` : 'Completa le scelte per iniziare';
  const plate = document.querySelector('.doll-char.preview .plate b'); if (plate) plate.textContent = el.value.trim() || 'Il tuo eroe';
}
