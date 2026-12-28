// Schermata Missioni: postura, slot attivi, zone, nemici, boss, compagni, avvio e riscossione
import { ZONES, ZONE_MAP, TYPE_MAP, MISSION_TYPES, BASE_OFFLINE_CAP_H, ORIENTATIONS, ORIENT_MAP, RISK } from '../../data/missions.js';
import { ZONE_ENEMIES, ENCOUNTERS, BALANCE, enemyImage, mechLines } from '../../data/enemies.js';
import { ELEMENTS } from '../../data/elements.js';
import { COMP_CONTEXTS, COMP_SLOT_LEVELS } from '../../data/companions.js';
import { POINTS_PER_LEVEL } from '../../data/stats.js';
import { computeStats, offlineCapMs } from '../../systems/stats.js';
import { missionSlotCount, NEXT_SLOT_LEVELS } from '../../systems/progression.js';
import { slotStatus, missionDurationMs, previewRewards, freeSlots, bossStatus, zoneLockReason, typeLockReason, riskLockReason } from '../../systems/missions.js';
import { POSTURES, estimateWin } from '../../systems/combat.js';
import { activeCompanions, referencePower } from '../../systems/companions.js';
import { RARITY_MAP } from '../../data/items.js';
import { COMPANIONS } from '../../data/companions.js';
import { fmtDuration, fmtMinutes, fmtNum, fmtDec } from '../../core/format.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { icon, elementIcon } from '../icons.js';
import { itemTile } from '../components.js';
import { challengeMul, bossDef } from '../../data/enemies.js';
import { bossRecommended } from '../../systems/companions.js';
import { dungeonScreen, towerScreen } from './dungeon.js';
export function timeText(slot, st) {
  if (!slot.repeat) return st.claimable ? 'Completata!' : `Termina tra ${fmtDuration(st.remaining)}`;
  if (st.claimable) {
    const base = `${st.cycles} ${st.cycles === 1 ? 'ciclo pronto' : 'cicli pronti'}`;
    return st.isCapped ? `${base} · limite offline raggiunto` : `${base} · prossimo tra ${fmtDuration(st.remaining)}`;
  }
  return `Prossimo ciclo tra ${fmtDuration(st.remaining)}`;
}
const memo = new Map();
export function winEstimate(state, zone, typeId, risk = false, challenge = 1) {
  const key = [state.player.level, computeStats(state).power, state.settings.posture, zone.id, typeId, risk ? 1 : 0, challenge, state.team.owned.map((s) => s + (state.team.gear[s] ? Object.values(state.team.gear[s]).length : 0)).join(',')].join('|');
  if (!memo.has(key)) { if (memo.size > 300) memo.clear(); memo.set(key, estimateWin(state, zone, typeId, state.settings.posture, 20, risk, challenge)); }
  return memo.get(key);
}
export const winChip = (pct) => `<span class="winchip ${pct >= 85 ? 'good' : pct >= 60 ? 'ok' : pct >= 35 ? 'hard' : 'risk'}" data-tip-title="Vittoria stimata" data-tip="Stima su alcuni scontri simulati con il tuo eroe attuale, la postura scelta e i compagni che intervengono.">${icon('swords')} ~${pct}%</span>`;
function slotCard(slot, state, now) {
  const zone = ZONE_MAP[slot.zone]; const type = TYPE_MAP[slot.type]; const st = slotStatus(slot, state, now);
  return `<div class="card slot ${st.claimable ? 'ready' : ''}" data-slot="${slot.id}" data-ready="${st.claimable ? 1 : 0}" data-cycles="${st.cycles}">
    <div class="slot-top"><div><b>${type.name}${slot.risk ? ' <em class="riskb">Rischiosa</em>' : ''}</b><small>${zone.name} · ${fmtDuration(slot.dur)} · ${(ORIENT_MAP[slot.orient] || ORIENT_MAP.bil).name}</small></div>
      <label class="switch" title="Ripete la missione finché non torni (max ${BASE_OFFLINE_CAP_H}h)">
        <input type="checkbox" data-change="repeat" data-id="${slot.id}" ${slot.repeat ? 'checked' : ''}>
        <span class="knob"></span><span class="switch-label">${icon('repeat')} Ripeti</span></label></div>
    <div class="bar"><i data-role="bar" style="width:${(st.pct * 100).toFixed(1)}%"></i></div>
    <div class="slot-bottom"><span class="time" data-role="time">${timeText(slot, st)}</span><div class="btn-row">
      ${st.claimable ? `<button type="button" class="btn btn-primary btn-sm" data-act="claim" data-id="${slot.id}">${icon('swords')} Riscuoti${st.cycles > 1 ? ` ×${st.cycles}` : ''}</button>` : ''}
      <button type="button" class="btn btn-ghost btn-sm" data-act="cancel" data-id="${slot.id}">Annulla</button></div></div></div>`;
}
function testBar(state) {
  const ts = state.settings.timeScale;
  const opt = (v, label) => `<option value="${v}" ${ts === v ? 'selected' : ''}>${label}</option>`;
  return `<div class="testbar ${ts > 1 ? 'on' : ''}"><label>${icon('clock')} Velocità test
    <select data-change="timescale">${opt(1, '×1 (normale)')}${opt(10, '×10')}${opt(60, '×60')}${opt(600, '×600')}</select></label>
    <button type="button" class="btn btn-ghost btn-sm" data-act="finish-all" ${state.missions.length || state.forge.job || Object.values(state.mounts.owned).some((m) => m.stage === 0) ? '' : 'disabled'}>Completa subito</button></div>`;
}
function postureCard(state) {
  const cur = state.settings.posture; const comps = activeCompanions(state, 'boss');
  return `<section class="card posture"><h4 class="sub" style="margin-top:0">Postura di battaglia</h4>
    <div class="seg">${Object.entries(POSTURES).map(([id, p]) => `<button type="button" class="${cur === id ? 'on' : ''}" data-act="posture" data-id="${id}" data-tip-title="${p.name}" data-tip="${esc(p.desc)}">${p.name}</button>`).join('')}</div>
    <p class="hint">${esc(POSTURES[cur].desc)} Vale per tutti gli scontri. Se perdi uno scontro di missione ottieni solo il ${Math.round(BALANCE.lossRewardPct * 100)}% di XP e oro e meno bottino.</p>
    ${comps.length ? `<p class="hint comp-note">${icon('paw')} Se cadi, ${comps.map((c) => `<b>${esc(c.name)}</b>`).join(' e poi ')} ${comps.length > 1 ? 'subentrano' : 'subentra'} nei boss e nelle missioni più dure (Incursioni, Spedizioni, Cacce, Assedi).</p>`
      : state.player.level >= COMP_SLOT_LEVELS[0] ? '<p class="hint comp-note">Non hai ancora scelto un compagno: la scelta è in Altro â†’ Compagni e cavalcature.</p>' : `<p class="hint">Al livello ${COMP_SLOT_LEVELS[0]} potrai reclutare compagni che subentrano quando cadi.</p>`}</section>`;
}
function bossBlock(state, zone, locked) {
  const bs = bossStatus(state, zone.id); const cur = Math.max(1, Math.min(ui.challenge[zone.id] || bs.unlocked, bs.unlocked)); const b = bossDef(zone.id, cur);
  const est = locked ? null : winEstimate(state, zone, 'boss', false, cur);
  const lvl = Math.min(zone.maxLv, Math.max(zone.minLv, state.player.level)) + BALANCE.bossLvOff; const rec = bossRecommended(lvl, cur, challengeMul); const mine = computeStats(state).power;
  const ratio = mine / rec; const cls = ratio >= 1.15 ? 'ok' : ratio >= 0.9 ? 'eq' : 'low';
  const next = zone.id === (state.zoneMax || 1) && zone.id < ZONES.length ? `<small class="gate">${icon('lock')} Sconfiggerlo apre: <b>${esc(ZONES[zone.id].name)}</b></small>` : '';
  const il = Math.min(100, zone.maxLv + 2 * (cur - 1));
  const chal = `<div class="chal"><button type="button" class="pm" data-act="chal" data-zone="${zone.id}" data-d="-1" ${cur <= 1 ? 'disabled' : ''} aria-label="Sfida più facile">−</button>
    <span><small>Livello di sfida</small><b>${cur}</b>${bs.unlocked > cur ? '' : cur === bs.unlocked && bs.unlocked > 1 ? '<em> (il più alto)</em>' : ''}</span>
    <button type="button" class="pm" data-act="chal" data-zone="${zone.id}" data-d="1" ${cur >= bs.unlocked ? 'disabled' : ''} aria-label="Sfida più difficile">+</button></div>`;
  return `<div class="boss-box"><img src="${enemyImage(zone.id, 'b')}" alt="" onerror="this.remove()">
    <div class="boss-info"><b>${esc(b.name)}</b><small><span class="el-${b.element}">${elementIcon(b.element)}</span> ${ELEMENTS[b.element].name} · Boss di zona${bs.kills ? ` · sconfitto ${bs.kills}×` : ''}</small>
      ${est != null ? winChip(est) : ''}
      <small class="power ${cls}">Potenza consigliata <b>${fmtNum(rec)}</b> · la tua <b>${fmtNum(mine)}</b></small>${next}</div>
    <button type="button" class="btn btn-primary btn-sm" data-act="boss-fight" data-zone="${zone.id}" data-ch="${cur}" ${locked || !bs.ready ? 'disabled' : ''}>${locked ? 'Bloccato' : bs.ready ? `${icon('swords')} Sfida` : `<span data-until="${Date.now() + bs.remaining}">${fmtDuration(bs.remaining)}</span>`}</button></div>
    ${locked ? '' : chal}
    <ul class="mech">${mechLines(b).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    <p class="muted small">Premi: XP, oro e materiali (+${Math.round(35 * (cur - 1))}% per il livello di sfida) e oggetti di livello ${il}${cur > (bs.best || 0) ? ': <b>Leggendario</b> la prima volta a questo livello di sfida' : ''}. Ogni vittoria sblocca il livello di sfida successivo.</p>`;
}
export function missionsScreen(state) {
  const seg = `<div class="segm">${[['missions', 'Missioni', 'missions'], ['dungeon', 'Dungeon', 'lock'], ['tower', 'Torre', 'skull']].map(([id, name, ic]) => `<button type="button" class="${ui.mTab === id ? 'on' : ''}" data-act="mtab" data-id="${id}">${icon(ic)} ${name}</button>`).join('')}</div>`;
  if (ui.mTab === 'dungeon') return seg + dungeonScreen(state);
  if (ui.mTab === 'tower') return seg + towerScreen(state);
  return seg + missionsList(state);
}
function missionsList(state) {
  const now = Date.now(); const p = state.player; const { mods } = computeStats(state);
  const total = missionSlotCount(p); const free = freeSlots(state); const zone = ZONE_MAP[ui.zone] || ZONES[0];
  const active = state.missions.map((m) => slotCard(m, state, now)).join('');
  const empties = Array.from({ length: Math.max(0, free) }, () => '<div class="card slot empty-slot"><span class="muted">Slot libero · scegli una missione qui sotto</span></div>').join('');
  const nextLv = NEXT_SLOT_LEVELS.find((l) => p.level < l);
  const lockedNote = nextLv ? `<p class="hint">Un nuovo slot missione si sblocca al livello ${nextLv}.</p>` : '';
  const zoneChips = ZONES.map((z) => { const locked = !!zoneLockReason(state, z.id);
    return `<button type="button" class="zone-chip ${z.id === zone.id ? 'selected' : ''} ${locked ? 'locked' : ''}" data-act="zone" data-zone="${z.id}">${locked ? icon('lock') : ''}<span>${z.id}</span></button>`; }).join('');
  const lockWhy = zoneLockReason(state, zone.id); const zoneLocked = !!lockWhy;
  const mobs = ZONE_ENEMIES[zone.id].mobs.map((m) => `<span class="mob" data-tip-title="${esc(m.name)}" data-tip="Elemento: ${ELEMENTS[m.element].name}"><img src="${enemyImage(zone.id, m.key)}" alt="" loading="lazy" onerror="this.remove()"></span>`).join('');
  const orient = ORIENT_MAP[ui.orient] || ORIENT_MAP.bil; const riskLock = riskLockReason(state, zone.id); const risk = ui.risk && !riskLock;
  const cards = MISSION_TYPES.map((t) => {
    const r = previewRewards(zone, t, mods, orient.id, risk); const dur = missionDurationMs(t, mods, 1) / 60000; const enc = ENCOUNTERS[t.id];
    const tl = typeLockReason(state, zone.id, t.id);
    const disabled = zoneLocked || !!tl || free <= 0; const reason = zoneLocked ? 'Bloccata' : tl ? tl : free <= 0 ? 'Slot pieni' : 'Avvia';
    const guarantee = t.guarantee ? `<span class="chip r-${t.guarantee}">Garantito: ${RARITY_MAP[t.guarantee].name}+</span>` : '';
    const n = enc.mobs + enc.elites; const comp = COMP_CONTEXTS.includes(t.id) && activeCompanions(state, t.id).length ? `<span class="chip comp-chip">${icon('paw')} Compagno in riserva</span>` : '';
    const lvOff = enc.lvOff + (risk ? RISK.lvOff : 0);
    return `<div class="card mission ${tl ? 'mlocked' : ''}"><div class="mission-head"><div><b>${t.name}</b><small>${icon('clock')} ${fmtMinutes(dur)}${mods.timeRed ? ` <em>(-${fmtDec(mods.timeRed)}%)</em>` : ''}${t.note ? ` · ${esc(t.note)}` : ''}</small></div>
      <button type="button" class="btn btn-primary btn-sm" data-act="start" data-zone="${zone.id}" data-type="${t.id}" ${disabled ? 'disabled' : ''}>${reason}</button></div>
      <div class="reward-row"><span>XP <b>${fmtNum(r.xp)}</b></span><span>${icon('coin')} <b>${fmtNum(r.gold)}</b></span>
      <span>${icon('gem')} <b>${r.matLo === r.matHi ? r.matLo : `${r.matLo}-${r.matHi}`}</b></span><span>${icon('bag')} <b>${r.rolls}</b> tiri</span></div>
      <div class="enc-row"><span>${icon('swords')} ${n} ${n === 1 ? 'nemico' : 'nemici'}${enc.elites ? ` (${enc.elites} élite)` : ''}${lvOff > 0 ? ` · livello +${lvOff}` : ''}</span>${zoneLocked || tl ? '' : winChip(winEstimate(state, zone, t.id, risk))}</div>${guarantee}${comp}</div>`;
  }).join('');
  const orientPanel = `<section class="card orient"><h4 class="sub" style="margin-top:0">Su cosa punti?</h4>
    <div class="chips-row">${ORIENTATIONS.map((o) => `<button type="button" class="ochip ${orient.id === o.id ? 'on' : ''}" data-act="orient" data-id="${o.id}" data-tip-title="${esc(o.name)}" data-tip="${esc(o.desc)}">${esc(o.name)}</button>`).join('')}</div>
    <p class="hint" style="margin:6px 0 8px">${esc(orient.desc)}</p>
    <label class="switch risk-sw ${riskLock ? 'off' : ''}">
      <input type="checkbox" data-change="risk" ${risk ? 'checked' : ''} ${riskLock ? 'disabled' : ''}><span class="knob"></span>
      <span class="switch-label">${icon('skull')} Rischiosa · ${riskLock ? `si sblocca a ${riskLock.toLowerCase()}` : `+50% ricompense, +1 tiro, nemici +${RISK.lvOff} livelli`}</span></label>
    ${risk ? `<p class="hint warn" style="margin:6px 0 0">Se perdi ottieni solo il ${Math.round(RISK.lossPct * 100)}% delle ricompense.</p>` : ''}</section>`;
  return `${testBar(state)}
    <h2 class="section-title">Missioni attive <span class="count">${state.missions.length}/${total}</span></h2>${active}${empties}${lockedNote}
    <p class="hint">Con <b>Ripeti</b> la missione continua anche mentre sei via, fino a ${fmtDuration(offlineCapMs(mods)).replace(/ 00m/, '')} di progressi offline. A ogni ciclo affronti i nemici della zona.</p>
    ${postureCard(state)}
    ${orientPanel}
    <h2 class="section-title">Zone</h2><div class="zone-chips">${zoneChips}</div>
    <section class="zone-banner" style="--z1:${zone.colors[0]};--z2:${zone.colors[1]}"><h3>${esc(zone.name)}</h3><p>${esc(zone.desc)}</p>
      <div class="zone-meta"><span>Livelli ${zone.minLv}-${zone.maxLv}</span><span>${icon('gem')} ${esc(zone.material.name)}</span></div>
      ${zoneLocked ? `<p class="warn">${icon('lock')} ${esc(lockWhy)}.</p>` : ''}
      <div class="mobs"><small class="muted">Nemici della zona</small><div class="mob-row">${mobs}</div></div>
      ${bossBlock(state, zone, zoneLocked)}</section>${cards}`;
}
function fightSummary(res) {
  const total = res.wins + res.losses;
  return `<div class="fight-sum ${res.losses ? (res.wins ? 'mixed' : 'bad') : 'good'}">
    <div>${icon('swords')} <b>${res.wins}</b> ${res.wins === 1 ? 'vittoria' : 'vittorie'} · <b>${res.losses}</b> ${res.losses === 1 ? 'sconfitta' : 'sconfitte'}${total > 1 ? ` su ${total} scontri` : ''}</div>
    ${res.losses ? `<small>Gli scontri persi danno solo il ${Math.round(BALANCE.lossRewardPct * 100)}% di XP e oro.</small>` : ''}
    ${res.companionUsed ? `<small class="comp-used">${icon('paw')} Un compagno è subentrato per continuare lo scontro.</small>` : ''}
    ${res.fight ? `<button type="button" class="btn btn-ghost btn-sm" data-act="replay-last">▶ ${total > 1 ? 'Rivedi l’ultimo scontro' : 'Rivedi lo scontro'}</button>` : ''}</div>`;
}
function lootBlock(res) {
  const shown = res.items.slice(0, 15); const more = res.items.length - shown.length;
  return `${res.items.length ? `<h4 class="sub">Bottino (${res.items.length})</h4><div class="loot-grid">${shown.map((it, i) => `<div class="loot-in" style="animation-delay:${Math.min(i, 14) * 70}ms">${itemTile(it)}</div>`).join('')}</div>
      ${more > 0 ? `<p class="muted small center">…e altri ${more} oggetti nello zaino</p>` : ''}` : '<p class="muted center">Nessun oggetto questa volta.</p>'}
    ${res.sold.count ? `<p class="warn small center">Zaino pieno: ${res.sold.count} oggetti venduti automaticamente per ${fmtNum(res.sold.gold)} oro.</p>` : ''}`;
}
function unlocksOf(res) {
  const unlocks = [];
  for (const l of NEXT_SLOT_LEVELS) if (res.levelFrom < l && res.levelTo >= l) unlocks.push('Nuovo slot missione sbloccato!');
  for (const z of ZONES) if (res.levelFrom < z.minLv && res.levelTo >= z.minLv) unlocks.push(`Nuova zona: ${z.name}`);
  const marks = [[15, 'Grande Archivio sbloccato (Altro)'], [20, 'Hai diritto a un uovo di cavalcatura (scheda Eroe)'], [30, 'Compagni sbloccati (Altro â†’ Compagni e cavalcature)'], [40, 'Secondo posto da compagno sbloccato']];
  for (const [lv, text] of marks) if (res.levelFrom < lv && res.levelTo >= lv) unlocks.push(text);
  for (const a of [[15, 'Nuova abilità: la seconda della tua sottoclasse!'], [30, 'Nuova abilità: la terza della tua sottoclasse!']]) if (res.levelFrom < a[0] && res.levelTo >= a[0]) unlocks.push(a[1]);
  if (res.levelUps) unlocks.unshift('â˜… Livello su: le statistiche di base crescono. Con l’oro puoi comprare punti extra (schermata Eroe)');
  return unlocks;
}
export function claimResultHtml(res) {
  const zone = ZONE_MAP[res.zoneId]; const type = TYPE_MAP[res.typeId];
  return `<h3 class="center">Missione completata</h3>
    <p class="muted center">${esc(type.name)}${res.risk ? ' · Rischiosa' : ''} · ${esc((ORIENT_MAP[res.orient] || ORIENT_MAP.bil).name)} · ${esc(zone.name)}${res.cycles > 1 ? ` · ${res.cycles} cicli` : ''}${res.offlineCycles ? ` (${res.offlineCycles} mentre eri via)` : ''}</p>
    ${fightSummary(res)}${res.levelUps ? `<div class="levelup">Livello ${res.levelTo}!</div>` : ''}${unlocksOf(res).map((u) => `<div class="unlock">${esc(u)}</div>`).join('')}
    <div class="reward-big"><div><small>Esperienza</small><b>+${fmtNum(res.xp)}</b></div><div><small>Oro</small><b>+${fmtNum(res.gold)}</b></div>
      <div><small>${esc(res.materialName)}</small><b>+${fmtNum(res.mats)}</b></div></div>
    ${res.events.length ? `<ul class="events">${res.events.map((e) => `<li>${esc(e)}</li>`).join('')}${res.eventCount > res.events.length ? `<li>…e altri ${res.eventCount - res.events.length} eventi</li>` : ''}</ul>` : ''}
    ${lootBlock(res)}<button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
}
export function bossResultHtml(res) {
  const zone = ZONE_MAP[res.zoneId];
  if (!res.win) return `<h3 class="center">Il boss resiste</h3><p class="muted center">${esc(zone.boss)} ti ha respinto. Si riprenderà tra ${BALANCE.bossLossCooldownMin} minuti.</p>
    ${fightSummary({ wins: 0, losses: 1, fight: res.fight, companionUsed: res.companionUsed })}
    <p class="hint">Consigli: distribuisci tutti i punti statistica, potenzia l’equipaggiamento nella Forgia, prova la postura difensiva, schiera un compagno o sfrutta il vantaggio elementale.</p>
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
  return `<h3 class="center">${esc(zone.boss)} sconfitto!${res.challenge > 1 ? ` · Sfida ${res.challenge}` : ''}</h3><p class="muted center">${res.firstKill ? 'Prima vittoria su questo boss: ricompensa leggendaria.' : 'Il boss tornerà a sfidarti dopo il riposo.'}</p>
    ${fightSummary({ wins: 1, losses: 0, fight: res.fight, companionUsed: res.companionUsed })}${res.unlockedChallenge ? `<div class="unlock zone">Livello di sfida ${res.unlockedChallenge} sbloccato: più difficile, oggetti migliori</div>` : ''}${res.unlockedZone ? `<div class="unlock zone">Nuova zona aperta: ${esc(ZONE_MAP[res.unlockedZone].name)}${res.levelTo < ZONE_MAP[res.unlockedZone].minLv ? ` (serve il livello ${ZONE_MAP[res.unlockedZone].minLv})` : ''}</div>` : ''}${res.levelUps ? `<div class="levelup">Livello ${res.levelTo}!</div>` : ''}${unlocksOf(res).map((u) => `<div class="unlock">${esc(u)}</div>`).join('')}
    <div class="reward-big"><div><small>Esperienza</small><b>+${fmtNum(res.xp)}</b></div><div><small>Oro</small><b>+${fmtNum(res.gold)}</b></div>
      <div><small>${esc(res.materialName)}</small><b>+${fmtNum(res.mats)}</b></div></div>${lootBlock(res)}
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
}
