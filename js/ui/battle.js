// Replay animato di uno scontro. Riceve gli eventi prodotto da systems/combat.js e li riproduce a schermo intero:
// ogni abilità ha il suo effetto (ui/fx.js), l'arma si vede in mano all'eroe e i compagni subentrano quando l'eroe cade.
import { esc } from './dom.js';
import { elementIcon } from './icons.js';
import { figureHtml } from './components.js';
import { ZONE_MAP } from '../data/missions.js';
import { ELEMENTS } from '../data/elements.js';
import { SUBCLASSES } from '../data/classes.js';
import { setFxLayer, setFxSpeed, playFx, hitSparks, shakeScreen } from './fx.js';

let root = null;
export function closeBattle() {
  if (root) { root.remove(); root = null; }
  const m = document.getElementById('modal');
  if (!m || m.hidden) document.body.classList.remove('modal-open');
}
const fmt = (n) => Math.round(n).toLocaleString('it-IT');
const isHeroSide = (id) => id[0] !== 'e';

export function playBattle(f) {
  return new Promise((resolve) => {
    closeBattle();
    const zone = ZONE_MAP[f.zoneId]; const meta = {};
    [f.hero, ...(f.companions || []), ...f.enemies].forEach((u) => { meta[u.id] = u; });
    root = document.createElement('div'); root.id = 'battle'; root.className = 'battle';
    root.style.setProperty('--z1', zone.colors[0]); root.style.setProperty('--z2', zone.colors[1]); root.style.setProperty('--aura', f.hero.aura || '#d4a94f');
    const card = (e) => `
      <div class="bu enemy k-${e.kind}" data-u="${e.id}">
        ${e.kind === 'boss' ? '<span class="bu-badge boss">BOSS</span>' : e.kind === 'elite' ? '<span class="bu-badge elite">ÉLITE</span>' : ''}
        <div class="bu-art"><img src="${e.img}" alt="" draggable="false" onerror="this.parentNode.classList.add('noimg')"><span class="fb el-${e.element}">${elementIcon(e.element)}</span></div>
        <div class="bu-name"><span class="el-${e.element}">${elementIcon(e.element)}</span>${esc(e.name)} <small>Liv. ${e.lvl}</small></div>
        <div class="hp"><i></i><em class="sh"></em><b>${fmt(e.maxHp)}/${fmt(e.maxHp)}</b></div><div class="fx"></div></div>`;
    const enemies = f.enemies.map(card).join('');
    const subName = SUBCLASSES[f.hero.sub] ? SUBCLASSES[f.hero.sub].name : '';
    root.innerHTML = `
      <div class="b-top"><div class="b-title">${esc(f.title)}</div>
        <div class="b-ctl"><button type="button" data-b="1" class="on">×1</button><button type="button" data-b="2">×2</button><button type="button" data-b="4">×4</button>
        <button type="button" data-b="skip" class="skip">Salta ▸▸</button></div></div>
      <div class="b-field">
        <div class="b-enemies n${f.enemies.length}">${enemies}</div>
        <div class="b-vs">⚔</div>
        <div class="bu hero" data-u="p"><div class="bu-art hero-art">${figureHtml({ look: f.hero.look, tier: f.hero.tier, weapon: f.hero.weapon, shield: f.hero.shield })}</div>
          ${f.hero.mount ? `<img class="bu-mount" src="${f.hero.mount.img}" alt="" draggable="false" onerror="this.remove()">` : ''}
          <div class="bu-name"><span class="el-${f.hero.element}">${elementIcon(f.hero.element)}</span><span class="hn">${esc(f.hero.name)}</span> <small class="hl">Liv. ${f.hero.lvl} · ${esc(subName)}</small></div>
          <div class="hp hero-hp"><i></i><em class="sh"></em><b>${fmt(f.hero.maxHp)}/${fmt(f.hero.maxHp)}</b></div><div class="fx"></div></div>
      </div>
      <div class="b-log" aria-live="polite"></div><div class="b-end" hidden></div><div class="b-fxl"></div>`;
    document.body.appendChild(root); document.body.classList.add('modal-open');
    setFxLayer(root.querySelector('.b-fxl'));

    const S = { speed: 1, skipped: false, cancel: null, cur: 'p' };
    setFxSpeed(1);
    const $u = (id) => root && root.querySelector(`[data-u="${isHeroSide(id) ? 'p' : id}"]`);
    const art = (id) => { const u = $u(id); return u && (u.querySelector('.bu-art') || u); };
    const sleep = (ms) => new Promise((r) => { if (S.skipped) return r(); const t = setTimeout(r, ms / S.speed); S.cancel = () => { clearTimeout(t); r(); }; });
    const logEl = root.querySelector('.b-log');
    const log = (html, cls = '') => { const d = document.createElement('div'); d.className = `ln ${cls}`; d.innerHTML = html; logEl.appendChild(d); while (logEl.children.length > 40) logEl.firstChild.remove(); logEl.scrollTop = logEl.scrollHeight; };
    const nm = (id) => `<b class="${isHeroSide(id) ? 'me' : 'foe'}">${esc(meta[id].name)}</b>`;
    const float = (id, text, cls) => { const u = $u(id); if (!u || S.skipped) return; const s = document.createElement('span'); s.className = `fl ${cls}`; s.textContent = text; s.style.setProperty('--dx', `${Math.round(Math.random() * 36 - 18)}px`); u.querySelector('.fx').appendChild(s); setTimeout(() => s.remove(), 1200); };
    const flash = (id, cls, ms = 400) => { const u = $u(id); if (!u) return; u.classList.remove(cls); void u.offsetWidth; u.classList.add(cls); setTimeout(() => u && u.classList.remove(cls), ms); };
    function applyHp(ev) {
      for (const id of Object.keys(ev.hp)) {
        if (isHeroSide(id)) continue;
        const u = $u(id); if (!u) continue; const m = meta[id].maxHp;
        u.querySelector('.hp i').style.width = `${Math.max(0, (100 * ev.hp[id]) / m)}%`; u.querySelector('.hp b').textContent = `${fmt(ev.hp[id])}/${fmt(m)}`;
        u.querySelector('.hp .sh').style.width = '0'; if (ev.hp[id] <= 0) u.classList.add('dead');
      }
      const h = $u('p'); const cur = ev.cur; const m = meta[cur].maxHp;
      h.querySelector('.hp i').style.width = `${Math.max(0, (100 * ev.hp[cur]) / m)}%`; h.querySelector('.hp b').textContent = `${fmt(ev.hp[cur])}/${fmt(m)}`;
      h.querySelector('.hp .sh').style.width = ev.sh[cur] > 0 ? `${Math.min(100, (100 * ev.sh[cur]) / m)}%` : '0';
      h.classList.toggle('dead', ev.hp[cur] <= 0);
      for (const id of Object.keys(ev.sh)) if (!isHeroSide(id)) continue;
    }
    function setHero(id, instant) {
      if (S.cur === id) return; S.cur = id; const c = meta[id]; const h = $u('p');
      h.querySelector('.hero-art').innerHTML = figureHtml({ look: c.look, tier: 1, weapon: c.weapon && c.weapon.img ? c.weapon : null });
      const mt = h.querySelector('.bu-mount'); if (mt) mt.style.display = c.companion ? 'none' : '';
      h.querySelector('.hn').textContent = c.name; h.querySelector('.hl').textContent = `Liv. ${c.lvl} · ${SUBCLASSES[c.sub] ? SUBCLASSES[c.sub].name : ''}`;
      h.classList.add('companion'); h.classList.remove('dead');
    }
    const abilPop = (id, text) => { const u = $u(id); if (!u || S.skipped) return; const s = document.createElement('span'); s.className = 'fl abil'; s.textContent = text; u.querySelector('.fx').appendChild(s); setTimeout(() => s.remove(), 1400); };
    const swing = (id) => { const w = $u(id) && $u(id).querySelector('.wpn'); if (w && w.animate && !S.skipped) w.animate([{ transform: 'rotate(-8deg)' }, { transform: 'rotate(-78deg) translate(-8%,-8%)' }, { transform: 'rotate(-8deg)' }], { duration: 340 / S.speed }); };
    const elColor = (el) => ({ aria: '#cfe3ff', terra: '#d9c27a', acqua: '#7fd8f5' }[el] || '#ffe3a0');

    async function play(ev) {
      switch (ev.k) {
        case 'start': applyHp(ev); break;
        case 'cast': {
          if (!isHeroSide(ev.a)) { const bu = $u(ev.a); if (bu) bu.classList.remove('charging'); }
          abilPop(ev.a, ev.abil); log(`${nm(ev.a)} usa <i>${esc(ev.abil)}</i>`, ev.ult ? 'abil ult' : 'abil');
          if (ev.ult && !S.skipped) { // abilità più forte: sipario scuro, raggio di luce e nome in grande
            const ub = document.createElement('div'); ub.className = 'b-ult'; ub.textContent = ev.abil; root.appendChild(ub); setTimeout(() => ub.remove(), 1500 / S.speed);
            playFx('ult', art(ev.a), [art(ev.a)]); await sleep(520);
          }
          const ms = playFx(ev.fx, art(ev.a), ev.tg.map((t) => art(t)));
          await sleep(Math.min(ms * 0.5, 620)); break;
        }
        case 'hit': {
          const heroSide = isHeroSide(ev.a);
          const wk = heroSide && meta[ev.a] && meta[ev.a].weapon ? meta[ev.a].weapon : null; const bossHit = !heroSide && meta[ev.a] && meta[ev.a].kind === 'boss';
          if (ev.basic || ev.heavy) { flash(ev.a, heroSide ? 'lunge-up' : 'lunge-down', 380); if (heroSide) swing(ev.a); await sleep(190); }
          flash(ev.t, 'hurt', 320);
          if (!S.skipped) {
            // colpo base: animazione propria del tipo di arma (nemici: artigli)
            if (ev.basic && !ev.combo) { playFx(`w-${wk ? wk.kind : 'claw'}`, art(ev.a), [art(ev.t)]); if (wk && wk.sig) playFx('w-sig', art(ev.a), [art(ev.t)]); }
            else if (ev.basic && ev.combo) playFx(`w-${wk ? wk.kind : 'claw'}`, art(ev.a), [art(ev.t)]);
            hitSparks(art(ev.t), ev.crit ? '#ffd45a' : elColor(meta[ev.a].element), ev.crit);
            if (ev.crit) { playFx('critburst', art(ev.a), [art(ev.t)]); root.classList.remove('crit-zoom'); void root.offsetWidth; root.classList.add('crit-zoom'); setTimeout(() => root && root.classList.remove('crit-zoom'), 360 / S.speed); await sleep(150); }
          }
          float(ev.t, `${ev.blocked ? '🛡 ' : ''}-${fmt(ev.d)}${ev.crit ? '!' : ''}${ev.em > 1 ? ' ▲' : ev.em < 1 ? ' ▼' : ''}`, ev.crit ? 'crit' : ev.lucky ? 'lucky' : isHeroSide(ev.t) ? 'dmg-me' : 'dmg');
          applyHp(ev);
          log(`${nm(ev.a)} colpisce ${nm(ev.t)}: <b>-${fmt(ev.d)}</b>${ev.crit ? ' <u>critico!</u>' : ''}${ev.lucky ? ' <u>fortuna!</u>' : ''}${ev.em > 1 ? ' <span class="adv">vantaggio elementale</span>' : ev.em < 1 ? ' <span class="res">resistito</span>' : ''}${ev.blocked ? ' <span class="res">(bloccato)</span>' : ''}${ev.abs ? ' <span class="res">(scudo)</span>' : ''}${ev.kill ? ` — <b>${esc(meta[ev.t].name)} cade</b>` : ''}`, isHeroSide(ev.t) ? 'in' : 'out');
          if (ev.kill && !isHeroSide(ev.t)) { const u = $u(ev.t); if (u) { if (!S.skipped) playFx(meta[ev.t] && meta[ev.t].kind === 'boss' ? 'finisher-boss' : 'finisher', art(ev.a), [art(ev.t)]); u.classList.add('ko'); } if (meta[ev.t] && meta[ev.t].kind === 'boss' && !S.skipped) await sleep(500); }
          await sleep(ev.kill ? 560 : (ev.basic || ev.heavy ? 300 : 230)); break;
        }
        case 'miss': flash(ev.t, 'dodge', 360); float(ev.t, 'Schivata', 'miss'); log(`${nm(ev.t)} schiva l’attacco di ${nm(ev.a)}`, 'miss'); await sleep(340); break;
        case 'telegraph': {
          const bu = $u(ev.a); if (bu) bu.classList.add('charging');
          float(ev.a, '⚠ Carica!', 'warnf'); log(`<b class="foe">${esc(meta[ev.a].name)}</b> sta caricando <u>${esc(ev.text)}</u>! <span class="adv">Colpo molto forte al prossimo turno</span>`, 'abil');
          if (!S.skipped) playFx('warn', art(ev.a), [art(ev.a)]); await sleep(520); break;
        }
        case 'summon': {
          const wrap = root.querySelector('.b-enemies');
          for (const u of ev.units) { meta[u.id] = u; wrap.insertAdjacentHTML('beforeend', card(u)); const el = $u(u.id); if (el) el.classList.add('arrive'); }
          wrap.className = `b-enemies n${Math.min(4, wrap.children.length)}`;
          log(esc(ev.text), 'abil'); const bu = art(ev.by); if (bu && !S.skipped) playFx('summon', bu, [bu]);
          applyHp(ev); await sleep(700); break;
        }
        case 'phase': {
          const banner = document.createElement('div'); banner.className = 'b-banner small'; banner.textContent = ev.text; root.appendChild(banner); setTimeout(() => banner.remove(), 1500 / S.speed);
          log(esc(ev.text), 'abil'); if (ev.fx && ev.a && !S.skipped) playFx(ev.fx, art(ev.a), [art(ev.a)]);
          applyHp(ev); await sleep(560); break;
        }
        case 'heal': applyHp(ev); float(ev.a, `+${fmt(ev.amt)}`, 'heal'); log(`${nm(ev.a)} recupera <b>${fmt(ev.amt)}</b> PV${ev.abil ? ` (${esc(ev.abil)})` : ''}`, 'heal'); await sleep(300); break;
        case 'shield': applyHp(ev); float(ev.a, `Scudo ${fmt(ev.amt)}`, 'shield'); log(`${nm(ev.a)} alza uno scudo da ${fmt(ev.amt)}`, 'heal'); await sleep(300); break;
        case 'buff': float(ev.a, ev.text, 'buff'); log(`${nm(ev.a)}: ${esc(ev.text)}`, 'heal'); await sleep(260); break;
        case 'status': float(ev.t, ev.text, 'status'); log(`${nm(ev.t)}: ${esc(ev.text)}`, 'status'); await sleep(220); break;
        case 'skip': float(ev.a, 'Stordito', 'status'); log(`${nm(ev.a)} salta il turno`, 'status'); await sleep(260); break;
        case 'swap': {
          log(`<b class="me">${esc(meta[ev.from].name)}</b> cade! <b class="me">${esc(meta[ev.to].name)}</b> subentra e continua lo scontro`, 'abil');
          const h = $u('p'); if (h) h.classList.add('swapping'); const banner = document.createElement('div'); banner.className = 'b-banner'; banner.textContent = `${meta[ev.to].name} subentra!`; root.appendChild(banner); setTimeout(() => banner.remove(), 1600 / S.speed);
          await sleep(550); setHero(ev.to); if (h) h.classList.remove('swapping'); applyHp(ev); await sleep(500); break;
        }
        default: break;
      }
    }
    function finish(last) {
      S.skipped = true; if (last) { setHero(last.cur); applyHp(last); }
      const win = f.win; const end = root.querySelector('.b-end'); end.hidden = false;
      end.innerHTML = `<div class="b-result ${win ? 'win' : 'lose'}">${win ? 'VITTORIA' : 'SCONFITTA'}</div>
        <p class="b-sub">${win ? (f.kind === 'boss' ? 'Il boss è caduto!' : 'I nemici sono sconfitti.') : (f.kind === 'boss' ? 'Il boss resiste. Rafforza il tuo eroe e riprova.' : 'Ricompense ridotte: potenzia il tuo equipaggiamento.')}</p>
        <button type="button" class="btn btn-primary btn-lg" data-b="done">Continua</button>`;
      root.querySelector('.b-ctl').hidden = true;
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]'); if (!b) return; e.stopPropagation(); const v = b.dataset.b;
      if (v === 'done') { closeBattle(); resolve(); return; }
      if (v === 'skip') { S.skipped = true; if (S.cancel) S.cancel(); return; }
      S.speed = Number(v) || 1; setFxSpeed(S.speed); root.querySelectorAll('.b-ctl button[data-b]').forEach((x) => x.classList.toggle('on', x.dataset.b === v));
    });
    (async () => {
      await sleep(550);
      const bossU = f.enemies.find((e) => e.kind === 'boss');
      if (bossU && !S.skipped) { // ingresso del boss: sipario rosso, onda d'urto e nome
        const bn = document.createElement('div'); bn.className = 'b-bossname'; bn.innerHTML = `<small>BOSS</small><b>${esc(bossU.name)}</b>`; root.appendChild(bn); setTimeout(() => bn.remove(), 1900 / S.speed);
        const bu = $u(bossU.id); if (bu) { bu.classList.add('boss-in'); setTimeout(() => bu.classList.remove('boss-in'), 1100 / S.speed); }
        playFx('bossintro', art(bossU.id), [art(bossU.id)]); await sleep(1250);
      }
      for (const ev of f.events) { if (S.skipped) break; if (ev.k === 'end') break; await play(ev); }
      if (!root) return;
      const last = [...f.events].reverse().find((e) => e.hp);
      if (S.skipped && last) log('— scontro riassunto —', 'status');
      await new Promise((r) => setTimeout(r, S.skipped ? 0 : 250));
      if (root) finish(last);
    })();
  });
}
