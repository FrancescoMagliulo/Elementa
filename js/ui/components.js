// Componenti HTML riutilizzabili
import { SLOT_MAP, RARITY_MAP, AFFIX_DEFS, STAT_LABEL, INVENTORY_CAP, effLevel } from '../data/items.js';
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { ZONES } from '../data/missions.js';
import { STAGE_NAMES, artStage, shieldTrait } from '../data/gear.js';
import { weaponInfo, weaponTraitFor, weaponUsable, isSig, NATIVE_TYPE } from '../data/weapons.js';
import { lookArt } from '../data/appearance.js';
import { fmtStat, fmtDec, fmtNum } from '../core/format.js';
import { sellValue } from '../systems/progression.js';
import { computeStats, powerWith, isAttuned, PLUS_BONUS } from '../systems/stats.js';
import { canEquip, canEquipOn, eligibleOwners } from '../systems/loot.js';
import { COMPANIONS } from '../data/companions.js';
import { ascImage, ascTier, roman } from '../data/prestige.js';
import { gearOf, companionPowerWith, companionCalc } from '../systems/companions.js';
import { icon, slotIcon, elementIcon, gemIcon } from './icons.js';
import { STONE_MAP, GRADE_NAMES, SOCKETS_MAX, socketCap, socketMax, removeCost } from '../data/mine.js';
import { stockList, addSocketInfo, mineUnlocked } from '../systems/mine.js';
import { levelFactor, slackOf } from '../systems/stats.js';
import { itemImage, materialImage } from './itemart.js';
import { esc } from './dom.js';
import { ui } from './uistate.js';
export function findItem(state, id) {
  const inBag = state.bag.find((i) => i.id === id); if (inBag) return { item: inBag, where: 'bag', owner: null };
  for (const it of Object.values(state.equipped)) if (it && it.id === id) return { item: it, where: 'equipped', owner: 'hero' };
  for (const [sub, gear] of Object.entries(state.team.gear || {})) for (const it of Object.values(gear)) if (it && it.id === id) return { item: it, where: 'equipped', owner: sub };
  return null;
}
export const ownerName = (state, owner) => (owner === 'hero' ? state.player.name : COMPANIONS[owner].name);
export const ownerGear = (state, owner) => (owner === 'hero' ? state.equipped : gearOf(state, owner));
const glow = (item) => (RARITY_MAP[item.rarity].index >= 3 ? 'glow' : '');
export const itemTitle = (item) => `${item.plus ? `+${item.plus} ` : ''}${item.name}`;
export function itemGlyph(item) {
  const src = itemImage(item);
  if (!src) return `<span class="tile-ico">${slotIcon(item.slot)}</span>`;
  return `<span class="tile-ico art-wrap"><img class="art-img" src="${src}" alt="" loading="lazy" draggable="false" onerror="this.parentNode.classList.add('noimg')"><span class="fb">${slotIcon(item.slot)}</span></span>`;
}
export function itemTile(item, act = 'item', extra = '') {
  return `<button type="button" class="tile r-${item.rarity} ${glow(item)} ${extra}" data-act="${act}" data-id="${item.id}" aria-label="${esc(item.name)}">
    ${itemGlyph(item)}<span class="tile-lv">${item.ilvl}</span>
    ${item.element ? `<span class="tile-el el-${item.element}">${elementIcon(item.element)}</span>` : ''}
    ${item.hybrid ? '<span class="tile-hy">✦</span>' : ''}${item.plus ? `<span class="tile-plus">+${item.plus}</span>` : ''}
    ${item.locked ? `<span class="tile-lock">${icon('lock')}</span>` : ''}${item.isNew ? '<span class="tile-new"></span>' : ''}
    ${extra.includes('foreign') ? `<span class="tile-sub">${esc((item.sub ? SUBCLASSES[item.sub].name : item.wt ? weaponInfo(item.wt).name : '').slice(0, 4))}.</span>` : ''}${/m-([a-z_]+)/.test(extra) ? `<span class="tile-sub mate">${esc(COMPANIONS[/m-([a-z_]+)/.exec(extra)[1]].name.slice(0, 5))}</span>` : ''}
    ${extra.includes('sel') ? `<span class="tile-check">${icon('check')}</span>` : ''}</button>`;
}
// "foreign" = non lo puoi usare né tu né i tuoi compagni (conta solo per l'Archivio e, in futuro, per gli scambi di gilda)
export function foreignClass(state, item) {
  if (item.slot === 'arma' && item.wt) {
    if (weaponUsable(item.wt, state.player.subclass)) return '';
    const m = state.team.owned.find((s) => weaponUsable(item.wt, s)); return m ? `mate m-${m}` : 'foreign';
  }
  if (item.sub && item.sub !== state.player.subclass) return state.team.owned.includes(item.sub) ? `mate m-${item.sub}` : 'foreign';
  return '';
}
export function affixText(a) {
  if (a.unique) return a.text;
  return AFFIX_DEFS[a.key].text(fmtDec(a.value), a.element ? ELEMENTS[a.element].name : '');
}
export const deltaBadge = (d) => d > 0 ? `<span class="delta up">▲ +${fmtNum(d)}</span>` : d < 0 ? `<span class="delta down">▼ ${fmtNum(d)}</span>` : '<span class="delta eq">＝ 0</span>';
// Critico e Schivata sugli oggetti sono "valore" (x10), non percentuali
export const fmtItemStat = (k, v) => (k === 'CRT' || k === 'SCH' ? `${fmtNum(v * 10)} valore` : fmtStat(k, v));
export function itemStatLines(state, item) {
  const mul = (1 + PLUS_BONUS * (item.plus || 0));
  return Object.entries(item.stats).map(([k, v]) => `<li><span>${STAT_LABEL[k]}</span><b>+${fmtItemStat(k, v * mul)}${item.plus ? ` <small class="muted">(${fmtItemStat(k, v)} base)</small>` : ''}</b></li>`).join('');
}
export function elementTag(state, item) {
  const els = item.hybrid || (item.element ? [item.element] : []);
  if (!els.length) return '';
  const att = isAttuned(item, state.player.element);
  return `<div class="el-tag el-${els[0]}">${els.map((e) => elementIcon(e)).join('')} ${item.hybrid ? 'Ibrido · ' : ''}${els.map((e) => ELEMENTS[e].name).join(' + ')}${att ? ' · Sintonia +10% statistiche' : ''}</div>`;
}
export function traitBlock(item, viewSub = null) {
  if (item.slot === 'arma' && item.wt) {
    const info = weaponInfo(item.wt); const sub = viewSub && weaponUsable(item.wt, viewSub) ? viewSub : null; const t = sub ? weaponTraitFor(item.wt, sub) : info.trait;
    const native = info.native && viewSub && NATIVE_TYPE[viewSub] === item.wt;
    return `<div class="sub-tag"><b>${esc(info.name)}</b> · ${isSig(item.wt) ? 'Arma firma' : `Arma di ${ELEMENTS[info.element].name}`} · ${STAGE_NAMES[artStage(item.tier || 1) - 1]} · Qualità ${item.tier || 1}/30<span class="trait"><b>${esc(t.name)}:</b> ${esc(t.text)}</span>${native ? '<span class="trait"><b>Maestria:</b> +6% Attacco, è il tipo preferito della tua sottoclasse</span>' : ''}</div>`;
  }
  if (!item.sub) return '';
  const t = item.slot === 'scudo' ? shieldTrait(item.sub) : null;
  return `<div class="sub-tag"><b>${esc(SUBCLASSES[item.sub].name)}</b> · ${STAGE_NAMES[artStage(item.tier || 1) - 1]} · Qualità ${item.tier || 1}/30${t ? `<span class="trait"><b>${esc(t.name)}:</b> ${esc(t.text)}</span>` : ''}</div>`;
}
// Nota se l'oggetto è troppo alto per il livello di chi lo usa (funziona solo in parte)
export function levelNote(state, item, owner) {
  const lv = owner && owner !== 'hero' ? Math.max(1, state.player.level - 2) : state.player.level; const f = levelFactor(item, lv);
  if (f >= 0.999) return '';
  return `<div class="compare warn-box">Oggetto di livello ${item.ilvl}: troppo alto per il livello ${lv}. Per ora funziona al <b>${Math.round(f * 100)}%</b> (pieno da livello ${item.ilvl - slackOf(item)}).</div>`;
}
// Incavi e pietre: si toccano per incastonare, togliere o forare un nuovo incavo
export function socketBlock(state, item) {
  const n = socketMax(item); const gems = item.gems || []; const add = addSocketInfo(state, item);
  if (!n && /Incavi al massimo/.test(add.reason)) return '';
  const slots = Array.from({ length: n }, (_, i) => { const g = gems[i]; const st = g && STONE_MAP[g.t];
    return `<button type="button" class="sock ${g ? 'full' : ''}" data-act="socket" data-id="${item.id}" data-i="${i}" data-tip-title="${g ? `${st.name} · ${GRADE_NAMES[g.g - 1]} (${g.g})` : 'Incavo libero'}" data-tip="${g ? `${st.text(g.g)}\nTocca per toglierla (costa oro).` : 'Tocca per incastonare una pietra.'}">${g ? `${gemIcon(st, g.g, 26)}<i>${g.g}</i>` : '<span>+</span>'}</button>`; }).join('');
  const mineLocked = !mineUnlocked(state);
  return `<h4 class="sub">Incavi · ${gems.filter(Boolean).length}/${n}</h4><div class="sockets">${slots || '<small class="muted">Nessun incavo.</small>'}
    ${item.sockets < socketCap(item) ? `<button type="button" class="btn btn-ghost btn-sm sock-add" data-act="socket-add" data-id="${item.id}">${icon('gem')} Fora un incavo · ${fmtNum(add.gold)} oro</button>` : ''}</div>
    ${mineLocked ? '<p class="hint">Le pietre si estraggono nella Miniera, dal livello 40.</p>' : ''}`;
}
// Scelta della pietra da incastonare in un incavo libero (o rimozione di quella presente)
export function socketPickerHtml(state, item, idx) {
  const g = (item.gems || [])[idx]; const st = g && STONE_MAP[g.t];
  if (g) return `<h3>Incavo ${idx + 1} · ${esc(item.name)}</h3>
    <div class="stone-row on">${gemIcon(st, g.g, 36)}<div class="stone-main"><b>${esc(st.name)} · ${GRADE_NAMES[g.g - 1]} (${g.g})</b><small>${esc(st.text(g.g))}</small></div></div>
    <p class="muted small">Per mettere un’altra pietra devi prima togliere questa: tornerà nel tuo magazzino. Costo: ${fmtNum(removeCost(g.g))} oro.</p>
    <button type="button" class="btn btn-primary btn-block" data-act="socket-remove" data-id="${item.id}" data-i="${idx}" ${state.player.gold >= removeCost(g.g) ? '' : 'disabled'}>Togli la pietra · ${fmtNum(removeCost(g.g))} oro</button>
    <button type="button" class="btn btn-ghost btn-block" data-act="item" data-id="${item.id}">Indietro</button>`;
  const list = stockList(state);
  return `<h3>Incastona una pietra</h3><p class="muted small">${esc(item.name)} · incavo ${idx + 1}</p>
    ${list.length ? list.map((s) => { const sp = STONE_MAP[s.id]; return `<button type="button" class="stone-row" data-act="socket-put" data-id="${item.id}" data-i="${idx}" data-t="${s.id}" data-g="${s.g}">${gemIcon(sp, s.g, 34)}
      <div class="stone-main"><b>${esc(sp.name)} · ${GRADE_NAMES[s.g - 1]} (${s.g})</b><small>${esc(sp.text(s.g))}</small></div><span class="stone-n">×${s.n}</span></button>`; }).join('')
      : '<div class="empty"><p>Non hai pietre. Estraile nella <b>Miniera</b> (scheda Forgia, dal livello 40).</p></div>'}
    <button type="button" class="btn btn-ghost btn-block" data-act="item" data-id="${item.id}">Indietro</button>`;
}
export const stoneChip = (stone, grade, n) => `<span class="stonechip" data-tip-title="${esc(stone.name)} · ${GRADE_NAMES[grade - 1]}" data-tip="${esc(stone.text(grade))}">${gemIcon(stone, grade, 22)}<b>${grade}</b>${n != null ? `<em>×${n}</em>` : ''}</span>`;
export function itemModalHtml(state, item, where, owner = null) {
  const r = RARITY_MAP[item.rarity]; const slot = SLOT_MAP[item.slot]; const src = itemImage(item);
  const affixLines = item.affixes.map((a) => `<li class="${a.unique ? 'unique' : ''}">${a.unique ? `<em>${esc(a.name)}</em> ` : ''}${esc(affixText(a))}</li>`).join('');
  let compare = ''; let actions = '';
  if (where === 'bag') {
    const owners = eligibleOwners(state, item); const cur = computeStats(state).power;
    const label = (o) => (o === 'hero' ? `Equipaggia su ${esc(state.player.name)}` : `Equipaggia su ${esc(COMPANIONS[o].name)}`);
    const delta = (o) => (o === 'hero' ? powerWith(state, item) - cur : companionPowerWith(state, o, item) - companionCalc(state, o).power);
    if (owners.length) compare = `<div class="compare">${owners.map((o) => `${esc(ownerName(state, o))}: Potenza ${deltaBadge(delta(o))}`).join('<br>')}</div>`;
    else compare = `<div class="compare warn-box">Equipaggiamento della sottoclasse <b>${esc(SUBCLASSES[item.sub].name)}</b>: né tu né i tuoi compagni lo potete usare. Conta nell’Archivio e potrai scambiarlo in gilda.</div>`;
    actions = (owners.length ? owners.map((o, i) => `<button type="button" class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'}" data-act="equip" data-id="${item.id}" data-owner="${o}">${label(o)}</button>`).join('') : '<button type="button" class="btn btn-primary" disabled>Non equipaggiabile</button>') + `
      <button type="button" class="btn btn-ghost" data-act="forge-item" data-id="${item.id}">${icon('forge')} Forgia · potenzia e riforgia</button>
      <button type="button" class="btn btn-ghost" data-act="lock" data-id="${item.id}">${icon('lock')} ${item.locked ? 'Sblocca' : 'Blocca'}</button>
      <button type="button" class="btn btn-ghost" data-act="sell" data-id="${item.id}" ${item.locked ? 'disabled' : ''}>Vendi · ${fmtNum(sellValue(item))} ${icon('coin')}</button>`;
  } else {
    actions = `<button type="button" class="btn btn-ghost" data-act="forge-item" data-id="${item.id}">${icon('forge')} Forgia · potenzia e riforgia</button>
      <button type="button" class="btn btn-ghost" data-act="unequip" data-slot="${item.slot}" data-owner="${owner || 'hero'}" ${state.bag.length >= INVENTORY_CAP ? 'disabled' : ''}>Rimuovi${owner && owner !== 'hero' ? ` da ${esc(COMPANIONS[owner].name)}` : ''}</button>`;
  }
  return `<div class="item-head r-${item.rarity} ${glow(item)}">
      <div class="item-ico ${src ? 'is-art' : ''}">${src ? `<img class="art-img" src="${src}" alt="" onerror="this.style.display='none'">` : slotIcon(item.slot)}</div>
      <div><h3 class="item-name">${esc(itemTitle(item))}</h3>
        <div class="muted">${r.name} · ${slot.name} · Livello oggetto ${item.ilvl}${r.lv ? ` (+${r.lv} di rarità = potenza livello ${effLevel(item)})` : ''}${owner && owner !== 'hero' ? ` · di ${esc(COMPANIONS[owner].name)}` : ''}</div>${elementTag(state, item)}</div></div>
    ${traitBlock(item, owner && owner !== 'hero' ? owner : state.player.subclass)}${levelNote(state, item, owner)}
    <ul class="stat-list">${itemStatLines(state, item)}</ul>${affixLines ? `<ul class="affix-list">${affixLines}</ul>` : ''}${socketBlock(state, item)}${compare}
    <div class="btn-col">${actions}</div>`;
}
// Slot dell'eroe (owner 'hero') o di un compagno: mostra l'oggetto indossato e quelli dello zaino che può usare
export function slotModalHtml(state, slotId, owner = 'hero') {
  const slot = SLOT_MAP[slotId]; const eq = ownerGear(state, owner)[slotId];
  const cur = owner === 'hero' ? computeStats(state).power : companionCalc(state, owner).power;
  const candidates = state.bag.filter((i) => i.slot === slotId && canEquipOn(state, i, owner))
    .map((i) => ({ item: i, delta: (owner === 'hero' ? powerWith(state, i) : companionPowerWith(state, owner, i)) - cur })).sort((a, b) => b.delta - a.delta);
  const row = (item, right, act) => `<button type="button" class="row-item r-${item.rarity}" data-act="${act}" data-id="${item.id}" data-owner="${owner}">
      <span class="tile mini r-${item.rarity}">${itemGlyph(item)}</span>
      <span class="row-main"><b>${esc(itemTitle(item))}</b><small>${RARITY_MAP[item.rarity].name} · Liv. ${item.ilvl}</small></span>${right}</button>`;
  return `<h3>${slot.name}${owner !== 'hero' ? ` · ${esc(COMPANIONS[owner].name)}` : ''}</h3><h4 class="sub">Equipaggiato</h4>
    ${eq ? row(eq, '<span class="muted">Attuale</span>', 'item') : '<p class="muted">Nessun oggetto equipaggiato.</p>'}
    <h4 class="sub">Nello zaino (${candidates.length})</h4>
    ${candidates.length ? candidates.map((c) => row(c.item, deltaBadge(c.delta), 'item')).join('') : '<p class="muted">Non hai altri oggetti per questo slot.</p>'}`;
}
export function matChip(mat, have, need) {
  const short = need != null && have < need;
  return `<span class="matchip ${short ? 'short' : ''}"><img src="${materialImage(mat.id)}" alt="" onerror="this.remove()"><b>${fmtNum(have)}${need != null ? `<small>/${fmtNum(need)}</small>` : ''}</b><em>${esc(mat.name)}</em></span>`;
}
export const allMatChips = (state) => ZONES.map((z) => matChip(z.material, state.player.materials[z.material.id] || 0)).join('');
export const goldChip = (have, need) => `<span class="matchip gold ${need != null && have < need ? 'short' : ''}">${icon('coin')}<b>${fmtNum(have)}${need != null ? `<small>/${fmtNum(need)}</small>` : ''}</b><em>Oro</em></span>`;
// Eroe con arma in mano e scudo. fig = { look, tier (forma 1-3), weapon:{img,rarity}, shield:{img} }
// La forma evolve con il livello: 2 = aura con particelle e cerchio di rune, 3 = alone dorato, raggi e più luce.
export function figureHtml(fig, cls = '') {
  const st = fig.tier || 1; const n = st === 3 ? 14 : st === 2 ? 8 : 0;
  const parts = Array.from({ length: n }, (_, i) => `<i class="pt" style="--i:${i}"></i>`).join('');
  return `<div class="fig tier-${st} ${cls}">${st > 1 ? '<span class="fig-halo"></span>' : ''}
    <img class="fig-art" src="${lookArt(fig.look, st)}" alt="" draggable="false">
    ${fig.shield && fig.shield.img ? `<img class="shd" src="${fig.shield.img}" alt="" draggable="false" onerror="this.remove()">` : ''}
    ${fig.weapon && fig.weapon.img ? `<img class="wpn wr-${fig.weapon.rarity}" src="${fig.weapon.img}" alt="" draggable="false" onerror="this.remove()">` : ''}
    ${st > 1 ? '<span class="fig-glint"></span><span class="fig-runes"></span>' : ''}${st > 2 ? '<span class="fig-runes r2"></span>' : ''}
    ${n ? `<span class="fig-parts">${parts}</span>` : ''}</div>`;
}

// ---- Ascesa: emblema, numero romano e testo (si mostra solo a chi è rinato almeno una volta) ----
export const ascCount = (state) => (state.rebirth && state.rebirth.count) || 0;
export function ascBadge(state, size = 28, cls = '') {
  const n = ascCount(state); if (!n) return '';
  const t = ascTier(n);
  return `<img class="asc-badge ${cls}" src="${ascImage(n)}" width="${size}" height="${size}" alt="" style="--ac:${t.color}" data-tip-title="Ascesa ${roman(n)} · ${t.name}" data-tip="Hai completato ${n} ${n === 1 ? 'Rinascita' : 'Rinascite'}. Non sei un normale livello 1: porti con te Stelle, Archivio e pietre.">`;
}
export const ascText = (state) => { const n = ascCount(state); return n ? `Ascesa ${roman(n)}` : ''; };

// Sezione richiudibile: tocca il titolo per aprirla o chiuderla (lo stato resta anche dopo l'aggiornamento della schermata)
export function fold(id, title, body, { open = false, note = '' } = {}) {
  const isOpen = id in ui.fold ? ui.fold[id] : open;
  return `<section class="fold ${isOpen ? 'open' : ''}"><button type="button" class="fold-head" data-act="fold" data-id="${id}" aria-expanded="${isOpen}"><b>${title}</b>${note ? `<small>${note}</small>` : ''}<span class="fold-ar">${icon('back')}</span></button>${isOpen ? `<div class="fold-body">${body}</div>` : ''}</section>`;
}
// Barra di schede (come i segmenti delle missioni)
export const segBar = (items, cur, act) => `<div class="segm n${items.length}">${items.map(([id, name, ic, badge]) => `<button type="button" class="${cur === id ? 'on' : ''}" data-act="${act}" data-id="${id}">${ic ? icon(ic) : ''} ${name}${badge ? `<i class="seg-badge">${badge}</i>` : ''}</button>`).join('')}</div>`;
