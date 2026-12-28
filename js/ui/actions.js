// Tutte le azioni dell'interfaccia (click, cambi, input)
import { getState, mutate, session, createCharacter, resetGame, replaceState } from '../core/state.js';
import { emit } from '../core/events.js';
import { exportSave, parseImport } from '../core/storage.js';
import { RARITY_MAP, INVENTORY_CAP } from '../data/items.js';
import { ZONE_MAP } from '../data/missions.js';
import { STAT_KEYS } from '../data/stats.js';
import { looksOf, LOOK_MAP, AURA_MAP, TITLES } from '../data/appearance.js';
import { subclassesOf } from '../data/classes.js';
import { startMission, claimMission, cancelMission, slotStatus, rescaleMissions, fightBoss } from '../systems/missions.js';
import { POSTURES } from '../systems/combat.js';
import { sellValue } from '../systems/progression.js';
import { emptyAlloc, sumAlloc, suggestDistribution, addToDraft, draftPlan, buyDraft, respec, respecRefund } from '../systems/allocation.js';
import { canEquipOn } from '../systems/loot.js';
import * as F from '../systems/forge.js';
import * as Feats from '../systems/feats.js';
import * as Arch from '../systems/archive.js';
import * as Mnt from '../systems/mounts.js';
import * as Cmp from '../systems/companions.js';
import { fmtNum } from '../core/format.js';
import { ui, freshCreate } from './uistate.js';
import { openModal, closeModal, closeAllModals, replaceModal, modalDepth, toast, confirmDialog } from './dom.js';
import { findItem, itemModalHtml, slotModalHtml } from './components.js';
import { COMPANIONS, RECRUIT } from '../data/companions.js';
import { claimResultHtml, bossResultHtml } from './screens/missions.js';
import { bulkModalHtml, bulkCandidates } from './screens/inventory.js';
import { customizeModalHtml } from './screens/customize.js';
import { forgeItemModalHtml, dismantleList } from './screens/forge.js';
import { NAME_RE } from './screens/create.js';
import { applyUpdate, checkForUpdate } from './pwa.js';
import { hideTooltip } from './tooltip.js';
import { playBattle } from './battle.js';
import * as Dg from '../systems/dungeon.js';
import * as Mn from '../systems/mine.js';
import * as Pr from '../systems/prestige.js';
import { STONE_MAP, GRADE_NAMES } from '../data/mine.js';
import { KEEP_PICK } from '../data/prestige.js';
import { socketPickerHtml } from './components.js';
import { rebirthModalHtml, ascensionModalHtml } from './screens/rebirth.js';
import { dungeonResultHtml, towerResultHtml } from './screens/dungeon.js';
import { burstAt } from './fx.js';
import { auraColor } from '../data/appearance.js';
const render = (opts) => emit('ui:render', opts);
let lastFight = null;
const showModal = (html) => (modalDepth() > 0 ? replaceModal(html) : openModal(html));
const rewardText = (r) => `+${fmtNum(r.gold || 0)} oro${r.xp ? `, +${fmtNum(r.xp)} XP` : ''}${r.levelUps ? ` · Livello ${getState().player.level}!` : ''}`;

export async function handleClick(act, el) {
  const state = getState(); const id = el.dataset.id;
  switch (act) {
    case 'tab':
      if (ui.tab === el.dataset.tab && ui.tab === 'more') { ui.more = 'menu'; ui.arch = null; }
      ui.tab = el.dataset.tab; hideTooltip(); render({ resetScroll: true }); break;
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
      ui.create = freshCreate(); ui.draft = emptyAlloc(); ui.tab = 'hero'; ui.more = 'menu'; ui.arch = null;
      render({ resetScroll: true }); toast('Il tuo viaggio ha inizio!', 'good'); break;
    }
    // ---------- personalizzazione ----------
    case 'customize': openModal(customizeModalHtml(state)); break;
    case 'custom-look': if (LOOK_MAP[id]) { mutate((s) => { s.player.look = id; }); replaceModal(customizeModalHtml(getState())); } break;
    case 'custom-aura': if (AURA_MAP[id]) { mutate((s) => { s.player.aura = id; }); replaceModal(customizeModalHtml(getState())); } break;
    // ---------- punti statistica ----------
    case 'goto-alloc': ui.tab = 'hero'; ui.hTab = 'stats'; render({ resetScroll: true }); break;
    case 'htab': ui.hTab = id; hideTooltip(); render({ resetScroll: false }); break;
    case 'fold': ui.fold[id] = el.getAttribute('aria-expanded') !== 'true'; render(); break;
    case 'goto-mount': ui.tab = 'hero'; ui.hTab = 'mount'; ui.charIdx = 0; render({ resetScroll: true }); break;
    case 'goto-settings': ui.tab = 'more'; ui.more = 'settings'; hideTooltip(); render({ resetScroll: true }); break;
    case 'stat-add': {
      const k = el.dataset.stat; if (!STAT_KEYS.includes(k)) break;
      ui.draft = addToDraft(state, ui.draft, k, Number(el.dataset.n) || 1); render(); break;
    }
    case 'stat-sub': {
      const k = el.dataset.stat;
      if (STAT_KEYS.includes(k) && ui.draft[k] > 0) ui.draft = { ...ui.draft, [k]: ui.draft[k] - 1 };
      render(); break;
    }
    case 'stat-clear': ui.draft = emptyAlloc(); render(); break;
    case 'stat-suggest': {
      ui.draft = suggestDistribution(state, 60, ui.draft);
      if (!sumAlloc(ui.draft)) toast('Non hai abbastanza oro per comprare punti.', 'bad');
      render(); break;
    }
    case 'stat-confirm': {
      const draft = ui.draft; let res;
      mutate((s2) => { res = buyDraft(s2, draft); });
      if (res.error) { toast(res.error, 'bad'); render(); break; }
      ui.draft = emptyAlloc(); toast(`${res.count} punti comprati${res.gold ? ` per ${fmtNum(res.gold)} oro` : ''}`, 'good'); break;
    }
    case 'stat-respec': {
      const refund = respecRefund(state.player);
      const ok = await confirmDialog({ title: 'Azzerare i punti statistica?', text: `Riavrai ${fmtNum(refund)} oro (il 50% di quello speso) e i punti gratuiti che avevi usato. Poi potrai ricomprare i punti come preferisci.`, confirmLabel: 'Azzera' });
      if (!ok) break;
      mutate((s2) => { respec(s2); }); ui.draft = emptyAlloc(); toast(`Punti azzerati: +${fmtNum(refund)} oro`, 'good'); break;
    }
    // ---------- oggetti ----------
    case 'slot': openModal(slotModalHtml(state, el.dataset.slot, el.dataset.owner || 'hero')); break;
    case 'item': {
      const found = findItem(state, id);
      if (!found) { toast('Oggetto non più disponibile.'); break; }
      if (found.item.isNew) mutate(() => { found.item.isNew = false; });
      showModal(itemModalHtml(getState(), found.item, found.where, found.owner)); break;
    }
    case 'equip': {
      const owner = el.dataset.owner || 'hero'; let name = ''; let denied = false;
      mutate((s2) => {
        const item = s2.bag.find((i) => i.id === id); if (!item) return;
        if (!canEquipOn(s2, item, owner)) { denied = true; return; }
        const r = Cmp.equipOn(s2, id, owner); if (r.ok) name = r.item.name;
      });
      if (denied) { toast('Quell’equipaggiamento non è adatto a questo personaggio.', 'bad'); break; }
      closeAllModals(); if (name) toast(`${name} equipaggiato${owner !== 'hero' ? ` su ${COMPANIONS[owner].name}` : ''}`, 'good'); break;
    }
    case 'unequip': {
      if (state.bag.length >= INVENTORY_CAP) { toast('Zaino pieno.', 'bad'); break; }
      mutate((s2) => { Cmp.unequipFrom(s2, el.dataset.slot, el.dataset.owner || 'hero'); });
      closeAllModals(); break;
    }
    case 'lock': {
      const f = findItem(state, id); if (!f) break;
      mutate(() => { f.item.locked = !f.item.locked; }); replaceModal(itemModalHtml(getState(), f.item, f.where, f.owner)); break;
    }
    case 'sell': {
      const f = findItem(state, id); if (!f || f.where !== 'bag' || f.item.locked) break;
      const value = sellValue(f.item);
      if (RARITY_MAP[f.item.rarity].index >= 3 || f.item.plus) {
        const ok = await confirmDialog({ title: 'Vendere questo oggetto?',
          text: `${f.item.name} (${RARITY_MAP[f.item.rarity].name}${f.item.plus ? `, +${f.item.plus}` : ''}) verrà venduto per ${fmtNum(value)} oro.`, confirmLabel: 'Vendi', danger: true });
        if (!ok) break;
      }
      mutate((s) => { const idx = s.bag.findIndex((i) => i.id === id); if (idx < 0) return; Mn.releaseGems(s, s.bag[idx]); s.bag.splice(idx, 1); s.player.gold += value; });
      closeAllModals(); toast(`Venduto per ${fmtNum(value)} oro`, 'good'); break;
    }
    case 'filter': ui.filter = el.dataset.filter; render(); break;
    case 'bulk-open': openModal(bulkModalHtml(state)); break;
    case 'bulk-sell': {
      const list = bulkCandidates(state, Number(el.dataset.max)); if (!list.length) break;
      const total = list.reduce((s, i) => s + sellValue(i), 0); const ids = new Set(list.map((i) => i.id));
      mutate((s) => { s.bag.filter((i) => ids.has(i.id)).forEach((i) => Mn.releaseGems(s, i)); s.bag = s.bag.filter((i) => !ids.has(i.id)); s.player.gold += total; });
      closeAllModals(); toast(`${list.length} oggetti venduti per ${fmtNum(total)} oro`, 'good'); break;
    }
    // ---------- missioni e scontri ----------
    case 'zone': ui.zone = Number(el.dataset.zone); render(); break;
    case 'posture': if (POSTURES[id]) { mutate((s) => { s.settings.posture = id; }); } break;
    case 'orient': ui.orient = id; render(); break;
    case 'start': {
      const slot = mutate((s) => startMission(s, Number(el.dataset.zone), el.dataset.type, Date.now(), { orient: ui.orient, risk: ui.risk }));
      if (slot) toast(`${ZONE_MAP[slot.zone].name}: missione avviata`, 'good'); else toast('Impossibile avviare la missione.', 'bad'); break;
    }
    case 'claim': {
      const res = mutate((s) => claimMission(s, id, Date.now(), session.start));
      if (!res) break;
      lastFight = res.fight;
      if (res.cycles === 1 && res.fight) await playBattle(res.fight);
      openModal(claimResultHtml(res)); break;
    }
    case 'hero-swing': {
      const w = el.querySelector('.wpn'); const col = el.dataset.aura || auraColor(state.player);
      if (w) { w.classList.remove('swing'); void w.offsetWidth; w.classList.add('swing'); setTimeout(() => w.classList.remove('swing'), 750); }
      burstAt(el, col, 18); break;
    }
    case 'mtab': ui.mTab = id; hideTooltip(); render({ resetScroll: true }); break;
    case 'ftab': ui.fTab = id; hideTooltip(); render({ resetScroll: true }); break;
    // ---------- Miniera e pietre ----------
    case 'mine-focus': mutate((s) => Mn.setFocus(s, id)); break;
    case 'dig-sel': ui.digSel[el.dataset.k] = id; render(); break;
    case 'dig-stone': ui.digSel.stone = id; render(); break;
    case 'dig-start': { const sel = ui.digSel; const r = mutate((s) => Mn.startDig(s, sel.depth, sel.dur, sel.stone)); if (r.error) toast(r.error, 'bad'); else toast('Scavo avviato: puoi anche chiudere il gioco.', 'good'); break; }
    case 'dig-collect': { const r = mutate((s) => Mn.collectDig(s, id)); if (r.error) toast(r.error, 'bad'); else toast(`Scavo finito: ${fmtNum(r.stones)} pietre (miglior grado ${r.best}) e ${fmtNum(r.mineral)} minerale`, 'good'); break; }
    case 'dig-collect-all': { const r = mutate((s) => Mn.collectAllDigs(s)); toast(`${r.n} scavi ritirati: ${fmtNum(r.stones)} pietre e ${fmtNum(r.mineral)} minerale`, 'good'); break; }
    case 'dig-cancel': {
      const ok = await confirmDialog({ title: 'Annullare lo scavo?', text: 'Perdi l’oro già speso e tutto quello che stava per essere estratto.', confirmLabel: 'Annulla scavo', danger: true }); if (!ok) break;
      mutate((s) => Mn.cancelDig(s, id)); break;
    }
    case 'mine-collect': { const r = mutate((s) => Mn.collectMine(s)); if (r.error) toast(r.error, 'bad'); else toast(`Ritirate ${fmtNum(r.stones)} pietre e ${fmtNum(r.mineral)} minerale`, 'good'); break; }
    case 'mine-up': { const r = mutate((s) => Mn.upgradeMine(s)); if (r.error) toast(r.error, 'bad'); else toast(`Miniera al livello ${r.level}!`, 'good'); break; }
    case 'stone-fuse': {
      const g = Number(el.dataset.g); const t = el.dataset.t; const r = mutate((s) => Mn.fuseStones(s, t, g));
      if (r.error) toast(r.error, 'bad'); else if (r.success) toast(`Fusione riuscita: ${STONE_MAP[t].name} grado ${r.grade}!`, 'good'); else toast(`Fusione fallita: hai perso 3 ${STONE_MAP[t].name} di grado ${g}.`, 'bad'); break;
    }
    case 'stone-fuse-all': {
      const g = Number(el.dataset.g); const t = el.dataset.t;
      const ok = await confirmDialog({ title: 'Fondere tutte?', text: `Fonde ${STONE_MAP[t].name} di grado ${g} finché hai 3 pietre uguali. Ogni fusione fallita fa perdere le 3 pietre.`, confirmLabel: 'Fondi tutte' }); if (!ok) break;
      const r = mutate((s) => Mn.fuseAll(s, t, g)); toast(`${r.tries} fusioni: ${r.wins} riuscite, ${r.lost} pietre perse`, r.wins ? 'good' : 'bad'); break;
    }
    case 'socket': { const f = findItem(state, id); if (f) replaceModal(socketPickerHtml(state, f.item, Number(el.dataset.i))); break; }
    case 'socket-put': {
      const f = findItem(state, id); if (!f) break; const r = mutate((s) => { const it = findItem(s, id).item; return Mn.socketGem(s, it, Number(el.dataset.i), el.dataset.t, Number(el.dataset.g)); });
      if (r.error) { toast(r.error, 'bad'); break; } toast('Pietra incastonata!', 'good'); const g2 = findItem(getState(), id); replaceModal(itemModalHtml(getState(), g2.item, g2.where, g2.owner)); break;
    }
    case 'socket-remove': {
      const r = mutate((s) => Mn.removeGem(s, findItem(s, id).item, Number(el.dataset.i))); if (r.error) { toast(r.error, 'bad'); break; }
      toast(`Pietra tolta (${fmtNum(r.cost)} oro)`, 'good'); const g2 = findItem(getState(), id); replaceModal(itemModalHtml(getState(), g2.item, g2.where, g2.owner)); break;
    }
    case 'socket-add': {
      const r = mutate((s) => Mn.addSocket(s, findItem(s, id).item)); if (r.error) { toast(r.error, 'bad'); break; }
      toast('Nuovo incavo forato!', 'good'); const g2 = findItem(getState(), id); replaceModal(itemModalHtml(getState(), g2.item, g2.where, g2.owner)); break;
    }
    // ---------- Rinascita ----------
    case 'tree-buy': { const r = mutate((s) => Pr.buyTree(s, id)); if (r.error) toast(r.error, 'bad'); else toast('Bonus potenziato!', 'good'); break; }
    case 'rebirth-open': ui.rbPicks = []; openModal(rebirthModalHtml(state)); break;
    case 'rb-pick': {
      const i = ui.rbPicks.indexOf(id); if (i >= 0) ui.rbPicks.splice(i, 1); else if (ui.rbPicks.length < KEEP_PICK) ui.rbPicks.push(id); else toast(`Puoi portare con te solo ${KEEP_PICK} oggetti.`);
      replaceModal(rebirthModalHtml(getState())); break;
    }
    case 'rebirth-go': {
      const ok = await confirmDialog({ title: 'Rinascere davvero?', text: 'Tornerai al livello 1. Perderai livello, oro, punti, zone, boss, dungeon, Torre e quasi tutto l’equipaggiamento. Terrai Stelle, Archivio, imprese, cavalcatura, compagni, pietre e gli oggetti scelti.', confirmLabel: 'Rinasci', danger: true });
      if (!ok) break; let r; mutate((s) => { r = Pr.rebirth(s, ui.rbPicks); });
      if (r.error) { toast(r.error, 'bad'); break; }
      closeAllModals(); ui.rbPicks = []; ui.tab = 'hero'; ui.more = 'menu'; ui.charIdx = 0; ui.zone = 1; ui.draft = emptyAlloc(); ui.challenge = {}; ui.mTab = 'missions';
      render({ resetScroll: true }); toast(`Rinascita! +${fmtNum(r.stars)} Stelle`, 'good'); openModal(ascensionModalHtml(getState(), r.stars)); break;
    }
    case 'chal': {
      const z = Number(el.dataset.zone); const bs = state.bossLevel[z] || 1; const cur = Math.max(1, Math.min(ui.challenge[z] || bs, bs));
      ui.challenge[z] = Math.max(1, Math.min(bs, cur + Number(el.dataset.d))); render(); break;
    }
    case 'dg-enter': {
      const r = mutate((s) => Dg.startDungeon(s, Number(id))); if (r.error) toast(r.error, 'bad'); else toast('Entri nel dungeon…', 'good'); break;
    }
    case 'dg-door': {
      const out = mutate((s) => Dg.stepDungeon(s, Number(el.dataset.i)));
      if (out.error) { toast(out.error, 'bad'); break; }
      if (out.fight) { lastFight = out.fight; await playBattle(out.fight); }
      else if (out.type === 'heal') toast('Ti riposi: vita recuperata.', 'good');
      else if (out.type === 'treasure') toast(`Tesoro! +${fmtNum(out.reward.gold)} oro${out.item ? ' e un oggetto' : ''}`, 'good');
      if (out.ended) openModal(dungeonResultHtml(out.ended)); break;
    }
    case 'dg-retreat': {
      const ok = await confirmDialog({ title: 'Ritirarti dal dungeon?', text: `Tieni il ${Math.round(50)}% di oro, esperienza e materiali raccolti e gli oggetti trovati. La chiave è persa.`, confirmLabel: 'Ritirati', danger: true });
      if (!ok) break; const res = mutate((s) => Dg.retreatDungeon(s)); if (res) openModal(dungeonResultHtml(res)); break;
    }
    case 'tower-climb': {
      const res = mutate((s) => Dg.climbTower(s)); if (res.error) { toast(res.error, 'bad'); break; }
      lastFight = res.fight; await playBattle(res.fight); openModal(towerResultHtml(res)); break;
    }
    case 'replay-last': if (lastFight) await playBattle(lastFight); break;
    case 'boss-fight': {
      const res = mutate((s) => fightBoss(s, Number(el.dataset.zone), Date.now(), Number(el.dataset.ch) || 1));
      if (res.error) { toast(res.error, 'bad'); break; }
      lastFight = res.fight; await playBattle(res.fight); openModal(bossResultHtml(res)); break;
    }
    case 'cancel': {
      const ok = await confirmDialog({ title: 'Annullare la missione?', text: 'Perderai i progressi e le ricompense di questa missione.', confirmLabel: 'Annulla missione', danger: true });
      if (ok) mutate((s) => cancelMission(s, id)); break;
    }
    case 'finish-all': mutate((s) => { s.missions.forEach((m) => { m.start = Date.now() - m.dur; }); if (s.forge.job) s.forge.job.start = Date.now() - s.forge.job.dur;
      (s.mine.digs || []).forEach((d) => { d.start = Date.now() - d.dur; }); s.bossCd = {};
      Object.values(s.mounts.owned).forEach((m) => { if (!(m.lv >= 1)) m.hatchStart = Date.now() - m.dur; }); }); toast('Missioni, forgia, scavi e uova completati!', 'good'); break;
    // ---------- forgia ----------
    case 'craft-zone': ui.craft.zone = Number(el.dataset.zone); render(); break;
    case 'craft-slot': ui.craft.slot = el.dataset.slot; render(); break;
    case 'craft-start': {
      const r = mutate((s) => F.startCraft(s, ui.craft.slot, ui.craft.zone));
      if (r.error) toast(r.error, 'bad'); else toast('La forgia è al lavoro…', 'good'); break;
    }
    case 'forge-collect': {
      const r = mutate((s) => F.collectCraft(s));
      if (r.error) { toast(r.error, 'bad'); break; }
      toast('Oggetto forgiato!', 'good'); showModal(itemModalHtml(getState(), r.item, 'bag')); break;
    }
    case 'forge-item': showModal(forgeItemModalHtml(state, id)); break;
    case 'forge-upgrade': {
      const f = F.findAny(state, id); const before = f ? f.item.plus || 0 : 0;
      const r = mutate((s) => F.tryUpgrade(s, id));
      const msg = r.error ? `✘ ${r.error}` : r.success ? `✔ Potenziato a +${r.plus}!` : `✘ Potenziamento fallito${r.plus < before ? `: scende a +${r.plus}` : ''}`;
      toast(msg, r.success ? 'good' : 'bad'); replaceModal(forgeItemModalHtml(getState(), id, msg)); break;
    }
    case 'forge-reroll': {
      const r = mutate((s) => F.rerollAffix(s, id, Number(el.dataset.i)));
      const msg = r.error ? `✘ ${r.error}` : '✔ Affisso riforgiato!';
      toast(msg, r.error ? 'bad' : 'good'); replaceModal(forgeItemModalHtml(getState(), id, msg)); break;
    }
    case 'fuse-slot': ui.fuse = { slot: el.dataset.slot, sel: [] }; render(); break;
    case 'fuse-toggle': {
      const sel = ui.fuse.sel; const i = sel.indexOf(id);
      if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(id); else toast('Hai già scelto 3 oggetti.');
      render(); break;
    }
    case 'fuse-go': {
      const ids = [...ui.fuse.sel]; const r = mutate((s) => F.fuse(s, ids));
      ui.fuse.sel = [];
      if (r.error) { toast(r.error, 'bad'); render(); break; }
      toast('Fusione riuscita: nasce un oggetto ibrido!', 'good'); openModal(itemModalHtml(getState(), r.item, 'bag')); break;
    }
    case 'dismantle-bulk': {
      const list = dismantleList(state, Number(el.dataset.max)); if (!list.length) break;
      const ids = list.map((i) => i.id); const r = mutate((s) => F.dismantle(s, ids));
      ui.fuse.sel = ui.fuse.sel.filter((x) => getState().bag.some((b) => b.id === x));
      toast(`${r.count} oggetti smantellati`, 'good'); break;
    }
    case 'dismantle-one': {
      const f = F.findAny(state, id); if (!f || f.where !== 'bag' || f.item.locked) break;
      if (RARITY_MAP[f.item.rarity].index >= 3 || f.item.plus) {
        const ok = await confirmDialog({ title: 'Smantellare questo oggetto?', text: `${f.item.name} verrà distrutto per ottenere materiali.`, confirmLabel: 'Smantella', danger: true });
        if (!ok) break;
      }
      const r = mutate((s) => F.dismantle(s, [id])); ui.fuse.sel = ui.fuse.sel.filter((x) => x !== id);
      closeAllModals(); toast(r.count ? 'Smantellato: materiali ottenuti' : 'Impossibile smantellare', r.count ? 'good' : 'bad'); break;
    }
    // ---------- Altro: navigazione, imprese, archivio, cavalcature, compagni ----------
    case 'more-go': ui.more = el.dataset.to; ui.arch = null; hideTooltip(); render({ resetScroll: true }); break;
    case 'goto-team': ui.tab = 'more'; ui.more = 'team'; render({ resetScroll: true }); break;
    case 'claim-daily': { const r = mutate((s) => Feats.claimDaily(s, Number(el.dataset.i))); if (r.error) toast(r.error, 'bad'); else toast(rewardText(r), 'good'); break; }
    case 'claim-daily-bonus': { const r = mutate((s) => Feats.claimDailyBonus(s)); if (r.error) toast(r.error, 'bad'); else toast(`Bonus giornaliero! ${rewardText(r)}`, 'good'); break; }
    case 'claim-ach': { const r = mutate((s) => Feats.claimAch(s, id)); if (r.error) toast(r.error, 'bad'); else toast(`Impresa, grado ${r.tier}! ${rewardText(r)}`, 'good'); break; }
    case 'arch-open': ui.arch = id; render({ resetScroll: true }); break;
    case 'arch-back': ui.arch = null; render({ resetScroll: true }); break;
    case 'arch-claim': { const r = mutate((s) => Arch.claimStep(s, id)); if (r.error) toast(r.error, 'bad'); else toast(`Gradino ${r.step}: +${fmtNum(r.xp)} XP${r.levelUps ? ` · Livello ${getState().player.level}!` : ''}`, 'good'); break; }
    case 'egg-claim': { const r = mutate((s) => Mnt.claimFirstEgg(s)); if (r.error) toast(r.error, 'bad'); else toast('Hai ricevuto un uovo!', 'good'); break; }
    case 'egg-hatch': { const r = mutate((s) => Mnt.hatch(s, el.dataset.el)); if (r.error) toast(r.error, 'bad'); else toast('L’uovo si è schiuso!', 'good'); break; }
    case 'mount-feed': { const before = state.mounts.owned[el.dataset.el].stage; const r = mutate((s2) => Mnt.feed(s2, el.dataset.el)); if (r.error) toast(r.error, 'bad'); else { const m2 = getState().mounts.owned[el.dataset.el]; toast(r.up ? `La cavalcatura è salita al livello ${m2.lv}!` : `Nutrita: +${fmtNum(r.xp)} esperienza`, 'good'); if (m2.stage > before) toast(`Nuovo stadio: ${m2.lv >= 1 ? 'la cavalcatura si è evoluta!' : ''}`, 'good'); } break; }
    case 'mount-use': mutate((s) => Mnt.setActiveMount(s, el.dataset.el)); break;
    case 'mount-buy': { const r = mutate((s) => Mnt.buyEgg(s, el.dataset.el)); if (r.error) toast(r.error, 'bad'); else toast('Nuovo uovo acquistato!', 'good'); break; }
    case 'comp-recruit': {
      const sub = el.dataset.sub; const c = COMPANIONS[sub];
      const ok = await confirmDialog({ title: `Scegliere ${c.name}?`, text: `La scelta è definitiva: non potrai sostituire ${c.name}. Costo: ${fmtNum(RECRUIT.gold)} oro e ${RECRUIT.matN} ${RECRUIT.matName}.`, confirmLabel: 'Scegli per sempre' });
      if (!ok) break;
      const r = mutate((s) => Cmp.recruit(s, sub)); if (r.error) toast(r.error, 'bad'); else { toast(`${c.name} si unisce a te!`, 'good'); ui.charIdx = getState().team.owned.length; } break;
    }
    case 'char': ui.charIdx = Number(el.dataset.i) || 0; hideTooltip(); render({ resetScroll: false }); break;
    case 'goto-char': ui.tab = 'hero'; ui.charIdx = Number(el.dataset.i) || 0; render({ resetScroll: true }); break;
    // ---------- altro ----------
    case 'export': {
      const blob = new Blob([exportSave(state)], { type: 'application/json' }); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `elementa-salvataggio-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
    }
    case 'reset': {
      const ok = await confirmDialog({ title: 'Cancellare tutto?', text: 'Il personaggio e tutti i progressi su questo dispositivo andranno persi.', confirmLabel: 'Cancella tutto', danger: true });
      if (ok) { resetGame(); ui.tab = 'hero'; ui.more = 'menu'; ui.arch = null; ui.draft = emptyAlloc(); render({ resetScroll: true }); } break;
    }
    default: break;
  }
}
export function handleChange(kind, el) {
  const state = getState();
  switch (kind) {
    case 'sort': ui.sort = el.value; render(); break;
    case 'risk': ui.risk = !!el.checked; render(); break;
    case 'repeat': {
      const slot = state.missions.find((m) => m.id === el.dataset.id); if (!slot) break;
      if (!el.checked && slotStatus(slot, state).cycles > 1) { toast('Riscuoti prima i cicli pronti.', 'bad'); render(); break; }
      mutate(() => { slot.repeat = el.checked; }); break;
    }
    case 'timescale': {
      const next = Number(el.value) || 1;
      mutate((s) => { const prev = s.settings.timeScale || 1; rescaleMissions(s, prev, next); s.settings.timeScale = next; });
      toast(next === 1 ? 'Velocità normale' : `Velocità ×${next}: vale anche per missioni, forgia, uova e boss in corso`, 'good'); break;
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
