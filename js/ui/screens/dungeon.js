// Schermate Super dungeon e Torre infinita
import { PORTALS, PORTAL_MAP, portalFloors, portalImage, TOWER_IMAGE, DUNGEON, TOWER } from '../../data/dungeons.js';
import { ZONE_MAP } from '../../data/missions.js';
import { ZONE_ENEMIES, enemyImage } from '../../data/enemies.js';
import { COMPANIONS } from '../../data/companions.js';
import { portalLock, keysNow, triesNow, towerFloorInfo } from '../../systems/dungeon.js';
import { lookFace, lookOf } from '../../data/appearance.js';
import { playerUnit, buildBoss, buildEncounter, simulate } from '../../systems/combat.js';
import { activeCompanions } from '../../systems/companions.js';
import { computeStats } from '../../systems/stats.js';
import { fmtNum, fmtDuration } from '../../core/format.js';
import { esc } from '../dom.js';
import { icon } from '../icons.js';
import { itemTile } from '../components.js';

const DOOR = {
  fight: { name: 'Scontro', ico: 'swords', desc: 'Due nemici. Piccole ricompense.' },
  elite: { name: 'Élite', ico: 'skull', desc: 'Nemici più forti: più ricompense e un oggetto.' },
  heal: { name: 'Cura', ico: 'VIT', desc: `Recuperi il ${Math.round(DUNGEON.healPct * 100)}% della vita (e rialzi i compagni caduti).` },
  treasure: { name: 'Tesoro', ico: 'gem', desc: 'Nessuno scontro: oro, materiali e un oggetto.' },
};
const bar = (frac, cls = '') => `<div class="hpbar ${cls}"><i style="width:${Math.max(0, Math.min(100, Math.round(frac * 100)))}%"></i><b>${Math.round(frac * 100)}%</b></div>`;

function runView(state) {
  const run = state.dungeon.run; const p = PORTAL_MAP[run.portal]; const last = run.floor >= run.floors - 1; const doors = run.doors[run.floor] || [];
  const comps = Object.keys(run.comps).map((sub) => `<div class="dg-unit"><img src="assets/characters/${COMPANIONS[sub].look}_face.webp" alt=""><div><b>${esc(COMPANIONS[sub].name)}</b>${run.comps[sub] > 0 ? bar(run.comps[sub], 'mate') : '<small class="down">Caduto</small>'}</div></div>`).join('');
  const doorBtn = (t, i) => `<button type="button" class="door door-${t}" data-act="dg-door" data-i="${i}"><span class="door-ico">${icon(DOOR[t].ico)}</span><b>${DOOR[t].name}</b><small>${DOOR[t].desc}</small></button>`;
  return `<section class="card dg-head" style="--img:url(${portalImage(p.id)})"><img class="dg-portal" src="${portalImage(p.id)}" alt="">
      <div><h3>${esc(p.name)}</h3><div class="muted">Piano <b>${Math.min(run.floor + 1, run.floors)}</b> di ${run.floors}${last ? ' · boss finale' : ''}</div></div></section>
    <section class="card"><h4 class="sub" style="margin-top:0">Il tuo gruppo · la vita non si ricarica</h4>
      <div class="dg-unit hero"><img src="${lookFace(lookOf(state.player).id)}" alt=""><div><b>${esc(state.player.name)}</b>${bar(run.hero)}</div></div>${comps}
      <p class="hint">Se il tuo eroe cade subentra un compagno e, a scontro vinto, l’eroe torna con il ${Math.round(DUNGEON.savedHp * 100)}% di vita. Un compagno caduto resta fuori finché non trovi una porta di cura.</p></section>
    <section class="card"><h4 class="sub" style="margin-top:0">${last ? 'Il boss ti aspetta' : 'Scegli una porta'}</h4>
      <div class="doors ${last ? 'one' : ''}">${last ? `<button type="button" class="door door-boss" data-act="dg-door" data-i="0"><span class="door-ico">${icon('skull')}</span><b>Boss finale</b><small>Molto duro. Vittoria: tanta esperienza, un oggetto Leggendario e, la prima volta, un oggetto <b>Mitico</b>.</small></button>` : doors.map((t, i) => doorBtn(t, i)).join('')}</div></section>
    <section class="card dg-acc"><h4 class="sub" style="margin-top:0">Bottino finora</h4>
      <div class="matrow"><span class="matchip gold">${icon('coin')}<b>${fmtNum(run.acc.gold)}</b><em>Oro</em></span><span class="matchip"><b>${fmtNum(run.acc.xp)}</b><em>XP</em></span><span class="matchip"><b>${run.loot.length}</b><em>oggetti</em></span></div>
      <button type="button" class="btn btn-ghost btn-sm" style="margin-top:10px" data-act="dg-retreat">Ritirati (tieni il ${Math.round(DUNGEON.retreatPct * 100)}% e gli oggetti)</button></section>`;
}
export function dungeonScreen(state) {
  const d = state.dungeon; const k = keysNow(state); const now = Date.now();
  const keysCard = `<section class="card keys"><div class="keys-row"><span class="keys-ico">${icon('lock')}</span><div><b>Chiavi: ${k.keys}/${DUNGEON.keysMax}</b><small class="muted">${k.keys >= DUNGEON.keysMax ? 'Piene' : `Prossima tra <span data-until="${now + k.nextIn}">${fmtDuration(k.nextIn)}</span>`} · ogni ingresso ne costa una</small></div></div></section>`;
  if (d.run) return keysCard + runView(state);
  const cards = PORTALS.map((p) => {
    const lock = portalLock(state, p.id); const cleared = d.cleared[p.id] || 0; const floors = portalFloors(p.id);
    return `<div class="card portal ${lock ? 'locked' : ''}"><img class="portal-img" src="${portalImage(p.id)}" alt="" loading="lazy">
      <div class="portal-main"><b>${esc(p.name)}</b><small class="muted">${esc(p.desc)}</small>
        <small>${floors} piani · livello ${p.minLv}${cleared ? ` · completato ${cleared}×` : ''}</small></div>
      <button type="button" class="btn btn-primary btn-sm" data-act="dg-enter" data-id="${p.id}" ${lock || k.keys < 1 ? 'disabled' : ''}>${lock ? `${icon('lock')} ${esc(lock)}` : k.keys < 1 ? 'Nessuna chiave' : 'Entra'}</button></div>`;
  }).join('');
  return `${keysCard}<section class="card intro"><p class="muted small">Ogni portale è un percorso a piani: a ogni piano scegli tra due porte (scontro, élite, cura o tesoro). <b>La vita non si ricarica</b> tra un piano e l’altro: scegli quando curarti. Il boss finale è molto duro: se lo batti ricevi <b>tanta esperienza</b>, un oggetto <b>Leggendario</b> e la prima volta un oggetto <b>Mitico</b>, e si apre il portale successivo.</p></section>${cards}`;
}
export function dungeonResultHtml(res) {
  const win = res.how === 'win'; const title = win ? 'Dungeon completato!' : res.how === 'retreat' ? 'Ti sei ritirato' : 'Sei caduto nel dungeon';
  const shown = res.items.slice(0, 12);
  return `<h3 class="center">${title}</h3><p class="muted center">${esc(res.name)} · ${res.floorsDone}/${res.floors} piani</p>
    ${res.mythic ? `<div class="mythic-banner">✦ Oggetto Mitico ottenuto! ✦</div>` : ''}${res.ascesi ? `<div class="asc-banner">★ Equipaggiamento Ascesi ottenuto! ★</div>` : ''}${res.signature ? `<div class="sig-banner">⚔ Arma firma ottenuta: ${esc(res.signature.name)}</div>` : ''}${res.levelUps ? `<div class="levelup">Livello ${res.levelTo}!</div>` : ''}
    ${res.unlockedNext ? `<div class="unlock zone">Nuovo portale aperto: ${esc(PORTAL_MAP[res.unlockedNext].name)}${res.levelTo < PORTAL_MAP[res.unlockedNext].minLv ? ` (serve il livello ${PORTAL_MAP[res.unlockedNext].minLv})` : ''}</div>` : ''}
    <div class="reward-big"><div><small>Esperienza</small><b>+${fmtNum(res.xp)}</b></div><div><small>Oro</small><b>+${fmtNum(res.gold)}</b></div><div><small>Materiali</small><b>+${fmtNum(res.mats)}</b></div></div>
    ${shown.length ? `<h4 class="sub">Bottino (${res.items.length})</h4><div class="loot-grid">${shown.map((it, i) => `<div class="loot-in" style="animation-delay:${i * 80}ms">${itemTile(it)}</div>`).join('')}</div>` : '<p class="muted center">Nessun oggetto.</p>'}
    ${res.sold.count ? `<p class="warn small center">Zaino pieno: ${res.sold.count} oggetti venduti per ${fmtNum(res.sold.gold)} oro.</p>` : ''}
    ${!win ? `<p class="hint center">Hai tenuto il ${Math.round((res.how === 'retreat' ? DUNGEON.retreatPct : DUNGEON.defeatPct) * 100)}% di quanto raccolto.</p>` : ''}
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
}
// ---------- Torre ----------
const memo = new Map();
function towerEstimate(state, info) {
  const key = [state.player.level, computeStats(state).power, state.settings.posture, info.floor, state.team.owned.join(',')].join('|');
  if (memo.has(key)) return memo.get(key); if (memo.size > 100) memo.clear();
  const zone = ZONE_MAP[info.zoneId]; const hero = playerUnit(state, state.settings.posture); const comps = activeCompanions(state, 'torre'); let w = 0; const n = 14;
  for (let i = 0; i < n; i++) {
    let enc; if (info.boss) { enc = buildBoss(zone, info.lvl, info.challenge); enc.units.forEach((u) => { u.maxHp = Math.round(u.maxHp * TOWER.bossMul); u.atk *= TOWER.bossMul; }); } else enc = buildEncounter(zone, 'lunga', state.player.level, false, { level: info.lvl, powerMul: info.power });
    if (simulate(hero, enc.units, { companions: comps, summon: enc.summon }).win) w++;
  }
  const v = Math.round((100 * w) / n); memo.set(key, v); return v;
}
export function towerScreen(state) {
  const t = state.tower; const tr = triesNow(state); const info = towerFloorInfo(t.floor); const est = towerEstimate(state, info);
  const zone = ZONE_MAP[info.zoneId]; const z = ZONE_ENEMIES[info.zoneId];
  const faces = info.boss ? `<span class="mob big"><img src="${enemyImage(info.zoneId, 'b')}" alt=""></span>` : z.mobs.map((m) => `<span class="mob"><img src="${enemyImage(info.zoneId, m.key)}" alt=""></span>`).join('');
  const cls = est >= 85 ? 'good' : est >= 60 ? 'ok' : est >= 35 ? 'hard' : 'risk';
  return `<section class="card tower-head" style="background-image:linear-gradient(rgba(10,8,16,.35),rgba(10,8,16,.92)),url(${TOWER_IMAGE})"><h3>Torre infinita</h3>
      <div class="tower-floor"><small>Prossimo piano</small><b>${info.floor}</b></div><div class="muted center">Il tuo record: piano <b>${t.best}</b></div></section>
    <section class="card"><div class="tower-info"><div class="mob-row">${faces}</div>
      <div><b>${info.boss ? 'Piano del boss' : 'Piano normale'}</b><small class="muted">Nemici di livello ${info.lvl} · ${esc(zone.name)}</small>
      <span class="winchip ${cls}" data-tip-title="Vittoria stimata" data-tip="Stima su scontri simulati con il tuo eroe, la postura e i compagni in riserva.">${icon('swords')} ~${est}%</span></div></div>
      ${info.boss ? `<p class="hint">Boss del piano ${info.floor}: ${info.mythic ? 'vittoria = oggetto <b>Leggendario</b> + oggetto <b>Mitico</b>' : 'vittoria = oggetto <b>Leggendario</b> garantito'}.</p>` : `<p class="hint">Ogni 10 piani c’è un boss (Leggendario garantito, Mitico ogni ${TOWER.mythicEvery}).</p>`}
      <div class="tries"><span>Tentativi <b>${tr.tries}/${TOWER.triesMax}</b></span><small class="muted">${tr.tries >= TOWER.triesMax ? 'Pieni' : `prossimo tra <span data-until="${Date.now() + tr.nextIn}">${fmtDuration(tr.nextIn)}</span>`}</small></div>
      <button type="button" class="btn btn-primary btn-block" data-act="tower-climb" ${tr.tries < 1 ? 'disabled' : ''}>${icon('swords')} Sali al piano ${info.floor}</button></section>
    <section class="card intro"><p class="muted small">La Torre non finisce mai: ogni piano è uno scontro (la vita si ricarica a ogni piano) e ogni vittoria ti porta più in alto. I nemici crescono piano dopo piano: serve un eroe sempre più forte, più i compagni in riserva. Ogni tentativo, vinto o perso, usa un tentativo (se ne ricarica uno ogni ${TOWER.tryMinutes} minuti).</p></section>`;
}
export function towerResultHtml(res) {
  const shown = res.items.slice(0, 8);
  return `<h3 class="center">${res.win ? `Piano ${res.floor} superato!` : `Sconfitta al piano ${res.floor}`}</h3>
    ${res.win ? `${res.items.some((i) => i.rarity === 'mitico') ? '<div class="mythic-banner">✦ Oggetto Mitico ottenuto! ✦</div>' : ''}${res.ascesi ? '<div class="asc-banner">★ Equipaggiamento Ascesi ottenuto! ★</div>' : ''}${res.signature ? `<div class="sig-banner">⚔ Arma firma ottenuta: ${esc(res.signature.name)}</div>` : ''}${res.levelUps ? `<div class="levelup">Livello ${res.levelTo}!</div>` : ''}
      <div class="reward-big"><div><small>Esperienza</small><b>+${fmtNum(res.xp)}</b></div><div><small>Oro</small><b>+${fmtNum(res.gold)}</b></div><div><small>Prossimo piano</small><b>${res.floor + 1}</b></div></div>
      ${shown.length ? `<h4 class="sub">Bottino</h4><div class="loot-grid">${shown.map((it, i) => `<div class="loot-in" style="animation-delay:${i * 80}ms">${itemTile(it)}</div>`).join('')}</div>` : ''}`
      : '<p class="muted center">Il piano resiste. Rafforza il tuo eroe, schiera i compagni o prova la postura difensiva, poi riprova.</p>'}
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Continua</button>`;
}
