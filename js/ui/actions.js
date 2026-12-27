// Tutte le azioni dell'interfaccia (click, cambi, input)
import { getState, mutate, session, createCharacter, resetGame, replaceState } from '../core/state.js';
import { emit } from '../core/events.js';
import { exportSave, parseImport } from '../core/storage.js';
import { RARITY_MAP, INVENTORY_CAP } from '../data/items.js';
import { ZONE_MAP } from '../data/missions.js';
import { looksOf } from '../data/appearance.js';
import { startMission, claimMission, cancelMission, slotStatus, rescaleMissions } from '../systems/missions.js';
import { sellValue } from '../systems/progression.js';
import { fmtNum } from '../core/format.js';
import { ui, freshCreate } from './uistate.js';
import { openModal, closeModal, closeAllModals, replaceModal, toast, confirmDialog } from './dom.js';
import { findItem, itemModalHtml, slotModalHtml } from './components.js';
import { claimResultHtml } from './screens/missions.js';
import { bulkModalHtml, bulkCandidates } from './screens/inventory.js';
import { NAME_RE } from './screens/create.js';
import { subclassesOf } from '../data/classes.js';
import { applyUpdate, checkForUpdate } from './pwa.js';

const render = (opts) => emit('ui:render', opts);

export async function handleClick(act, el) {
  const state = getState();
  const id = el.dataset.id;

  switch (act) {
    case 'tab':
      ui.tab = el.dataset.tab;
      render({ resetScroll: true });
      break;

    case 'close-modal':
      closeModal();
      break;

    case 'update-now':
      applyUpdate();
      break;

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
      render();
      break;
    case 'create-sub':
      ui.create.subclass = id;
      render();
      break;
    case 'create-look':
      ui.create.look = id;
      render();
      break;
    case 'create-aura':
      ui.create.aura = id;
      render();
      break;
    case 'create-start': {
      const c = ui.create;
      if (!NAME_RE.test(c.name.trim()) || !c.element || !c.subclass || !c.look) return;
      createCharacter({
        name: c.name.trim(), element: c.element, subclass: c.subclass,
        look: c.look, aura: c.aura, title: c.title,
      });
      ui.create = freshCreate();
      ui.tab = 'hero';
      render({ resetScroll: true });
      toast('Il tuo viaggio ha inizio!', 'good');
      break;
    }

    // ---------- oggetti ----------
    case 'slot':
      openModal(slotModalHtml(state, el.dataset.slot));
      break;

    case 'item': {
      const found = findItem(state, id);
      if (!found) { toast('Oggetto non più disponibile.'); break; }
      if (found.item.isNew) mutate(() => { found.item.isNew = false; });
      openModal(itemModalHtml(getState(), found.item, found.where));
      break;
    }

    case 'equip': {
      let name = '';
      mutate((s) => {
        const idx = s.bag.findIndex((i) => i.id === id);
        if (idx < 0) return;
        const item = s.bag[idx];
        const old = s.equipped[item.slot];
        s.bag.splice(idx, 1);
        if (old) s.bag.push(old);
        s.equipped[item.slot] = item;
        name = item.name;
      });
      closeAllModals();
      if (name) toast(`${name} equipaggiato`, 'good');
      break;
    }

    case 'unequip': {
      if (state.bag.length >= INVENTORY_CAP) { toast('Zaino pieno.', 'bad'); break; }
      mutate((s) => {
        const it = s.equipped[el.dataset.slot];
        if (!it) return;
        delete s.equipped[el.dataset.slot];
        s.bag.push(it);
      });
      closeAllModals();
      break;
    }

    case 'lock': {
      const f = findItem(state, id);
      if (!f) break;
      mutate(() => { f.item.locked = !f.item.locked; });
      replaceModal(itemModalHtml(getState(), f.item, f.where));
      break;
    }

    case 'sell': {
      const f = findItem(state, id);
      if (!f || f.where !== 'bag' || f.item.locked) break;
      const value = sellValue(f.item);
      if (RARITY_MAP[f.item.rarity].index >= 3) {
        const ok = await confirmDialog({
          title: 'Vendere questo oggetto?',
          text: `${f.item.name} (${RARITY_MAP[f.item.rarity].name}) verrà venduto per ${fmtNum(value)} oro.`,
          confirmLabel: 'Vendi', danger: true,
        });
        if (!ok) break;
      }
      mutate((s) => {
        const idx = s.bag.findIndex((i) => i.id === id);
        if (idx < 0) return;
        s.bag.splice(idx, 1);
        s.player.gold += value;
      });
      closeAllModals();
      toast(`Venduto per ${fmtNum(value)} oro`, 'good');
      break;
    }

    case 'filter':
      ui.filter = el.dataset.filter;
      render();
      break;

    case 'bulk-open':
      openModal(bulkModalHtml(state));
      break;

    case 'bulk-sell': {
      const list = bulkCandidates(state, Number(el.dataset.max));
      if (!list.length) break;
      const total = list.reduce((s, i) => s + sellValue(i), 0);
      const ids = new Set(list.map((i) => i.id));
      mutate((s) => {
        s.bag = s.bag.filter((i) => !ids.has(i.id));
        s.player.gold += total;
      });
      closeAllModals();
      toast(`${list.length} oggetti venduti per ${fmtNum(total)} oro`, 'good');
      break;
    }

    // ---------- missioni ----------
    case 'zone':
      ui.zone = Number(el.dataset.zone);
      render();
      break;

    case 'start': {
      const slot = mutate((s) => startMission(s, Number(el.dataset.zone), el.dataset.type));
      if (slot) toast(`${ZONE_MAP[slot.zone].name}: missione avviata`, 'good');
      else toast('Impossibile avviare la missione.', 'bad');
      break;
    }

    case 'claim': {
      const res = mutate((s) => claimMission(s, id, Date.now(), session.start));
      if (res) openModal(claimResultHtml(res));
      break;
    }

    case 'cancel': {
      const ok = await confirmDialog({
        title: 'Annullare la missione?',
        text: 'Perderai i progressi e le ricompense di questa missione.',
        confirmLabel: 'Annulla missione', danger: true,
      });
      if (ok) mutate((s) => cancelMission(s, id));
      break;
    }

    case 'finish-all':
      mutate((s) => { s.missions.forEach((m) => { m.start = Date.now() - m.dur; }); });
      toast('Missioni completate!', 'good');
      break;

    // ---------- altro ----------
    case 'export': {
      const blob = new Blob([exportSave(state)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `elementa-salvataggio-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      break;
    }

    case 'reset': {
      const ok = await confirmDialog({
        title: 'Cancellare tutto?',
        text: 'Il personaggio e tutti i progressi su questo dispositivo andranno persi.',
        confirmLabel: 'Cancella tutto', danger: true,
      });
      if (ok) {
        resetGame();
        ui.tab = 'hero';
        render({ resetScroll: true });
      }
      break;
    }

    default:
      break;
  }
}

export function handleChange(kind, el) {
  const state = getState();
  switch (kind) {
    case 'sort':
      ui.sort = el.value;
      render();
      break;

    case 'repeat': {
      const slot = state.missions.find((m) => m.id === el.dataset.id);
      if (!slot) break;
      if (!el.checked && slotStatus(slot, state).cycles > 1) {
        toast('Riscuoti prima i cicli pronti.', 'bad');
        render();
        break;
      }
      mutate(() => { slot.repeat = el.checked; });
      break;
    }

    case 'timescale': {
      const next = Number(el.value) || 1;
      mutate((s) => {
        const prev = s.settings.timeScale || 1;
        rescaleMissions(s, prev, next);
        s.settings.timeScale = next;
      });
      toast(next === 1 ? 'Velocità normale' : `Velocità ×${next}: vale anche per le missioni in corso`, 'good');
      break;
    }

    case 'create-title':
      ui.create.title = el.value;
      render();
      break;

    case 'create-name':
      render();
      break;

    case 'import': {
      const file = el.files && el.files[0];
      if (!file) break;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = parseImport(String(reader.result));
          const ok = await confirmDialog({
            title: 'Importare il salvataggio?',
            text: 'Sostituirà il personaggio attuale su questo dispositivo.',
            confirmLabel: 'Importa',
          });
          if (ok) { replaceState(data); toast('Salvataggio importato.', 'good'); }
        } catch (e) {
          toast('File non valido.', 'bad');
        }
      };
      reader.readAsText(file);
      el.value = '';
      break;
    }

    default:
      break;
  }
}

export function handleInput(kind, el) {
  if (kind !== 'create-name') return;
  ui.create.name = el.value;
  // aggiorna solo il pulsante, senza ridisegnare (per non perdere il focus)
  const btn = document.querySelector('[data-act="create-start"]');
  if (!btn) return;
  const c = ui.create;
  const ready = NAME_RE.test(el.value.trim()) && c.element && c.subclass && c.look;
  btn.disabled = !ready;
  btn.textContent = ready ? `Inizia l'avventura come ${el.value.trim()}` : 'Completa le scelte per iniziare';
  const plate = document.querySelector('.doll-char.preview .plate b');
  if (plate) plate.textContent = el.value.trim() || 'Il tuo eroe';
}
