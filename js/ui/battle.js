// Replay animato di uno scontro. Riceve l'elenco di eventi prodotto da systems/combat.js e lo riproduce a schermo intero.
// playBattle(fight) -> Promise che si risolve quando il giocatore preme "Continua".
import { esc } from './dom.js';
import { elementIcon } from './icons.js';
import { lookArt } from '../data/appearance.js';
import { ZONE_MAP } from '../data/missions.js';

let root = null;
export function closeBattle() {
  if (root) { root.remove(); root = null; }
  const m = document.getElementById('modal');
  if (!m || m.hidden) document.body.classList.remove('modal-open');
}
const fmt = (n) => Math.round(n).toLocaleString('it-IT');

export function playBattle(f) {
  return new Promise((resolve) => {
    closeBattle();
    const zone = ZONE_MAP[f.zoneId]; const meta = {}; const maxHp = {};
    [f.hero, ...f.enemies].forEach((u) => { meta[u.id] = u; maxHp[u.id] = u.maxHp; });
    root = document.createElement('div'); root.id = 'battle'; root.className = 'battle';
    root.style.setProperty('--z1', zone.colors[0]); root.style.setProperty('--z2', zone.colors[1]);
    root.style.setProperty('--aura', f.hero.aura || '#d4a94f');
    const enemies = f.enemies.map((e) => `
      <div class="bu enemy k-${e.kind}" data-u="${e.id}">
        ${e.kind === 'boss' ? '<span class="bu-badge boss">BOSS</span>' : e.kind === 'elite' ? '<span class="bu-badge elite">ÉLITE</span>' : ''}
        <div class="bu-art"><img src="${e.img}" alt="" draggable="false" onerror="this.parentNode.classList.add('noimg')"><span class="fb el-${e.element}">${elementIcon(e.element)}</span></div>
        <div class="bu-name"><span class="el-${e.element}">${elementIcon(e.element)}</span>${esc(e.name)} <small>Liv. ${e.lvl}</small></div>
        <div class="hp"><i></i><em class="sh"></em><b>${fmt(e.maxHp)}/${fmt(e.maxHp)}</b></div><div class="fx"></div></div>`).join('');
    root.innerHTML = `
      <div class="b-top"><div class="b-title">${esc(f.title)}</div>
        <div class="b-ctl"><button type="button" data-b="1" class="on">×1</button><button type="button" data-b="2">×2</button><button type="button" data-b="4">×4</button>
        <button type="button" data-b="skip" class="skip">Salta ▸▸</button></div></div>
      <div class="b-field">
        <div class="b-enemies n${f.enemies.length}">${enemies}</div>
        <div class="b-vs">⚔</div>
        <div class="bu hero" data-u="p"><div class="bu-art hero-art"><img src="${lookArt(f.hero.look)}" alt="" draggable="false"></div>
          <div class="bu-name"><span class="el-${f.hero.element}">${elementIcon(f.hero.element)}</span>${esc(f.hero.name)} <small>Liv. ${f.hero.lvl}</small></div>
          <div class="hp hero-hp"><i></i><em class="sh"></em><b>${fmt(f.hero.maxHp)}/${fmt(f.hero.maxHp)}</b></div><div class="fx"></div></div>
      </div>
      <div class="b-log" aria-live="polite"></div><div class="b-end" hidden></div>`;
    document.body.appendChild(root); document.body.classList.add('modal-open');

    const S = { speed: 1, skipped: false, cancel: null };
    const $u = (id) => root && root.querySelector(`[data-u="${id}"]`);
    const sleep = (ms) => new Promise((r) => { if (S.skipped) return r(); const t = setTimeout(r, ms / S.speed); S.cancel = () => { clearTimeout(t); r(); }; });
    const logEl = root.querySelector('.b-log');
    const log = (html, cls = '') => { const d = document.createElement('div'); d.className = `ln ${cls}`; d.innerHTML = html; logEl.appendChild(d); while (logEl.children.length > 40) logEl.firstChild.remove(); logEl.scrollTop = logEl.scrollHeight; };
    const nm = (id) => `<b class="${id === 'p' ? 'me' : 'foe'}">${esc(meta[id].name)}</b>`;
    const float = (id, text, cls) => { const u = $u(id); if (!u) return; const s = document.createElement('span'); s.className = `fl ${cls}`; s.textContent = text; s.style.setProperty('--dx', `${Math.round(Math.random() * 36 - 18)}px`); u.querySelector('.fx').appendChild(s); setTimeout(() => s.remove(), 1200); };
    const flash = (id, cls, ms = 400) => { const u = $u(id); if (!u) return; u.classList.remove(cls); void u.offsetWidth; u.classList.add(cls); setTimeout(() => u && u.classList.remove(cls), ms); };
    const applyHp = (ev, instant) => {
      for (const id of Object.keys(ev.hp)) {
        const u = $u(id); if (!u) continue; const m = maxHp[id];
        u.querySelector('.hp i').style.width = `${Math.max(0, (100 * ev.hp[id]) / m)}%`;
        u.querySelector('.hp b').textContent = `${fmt(ev.hp[id])}/${fmt(m)}`;
        u.querySelector('.hp .sh').style.width = ev.sh[id] > 0 ? `${Math.min(100, (100 * ev.sh[id]) / m)}%` : '0';
        if (ev.hp[id] <= 0) u.classList.add('dead'); else if (instant) u.classList.remove('dead');
      }
    };
    const abilPop = (id, text) => { const u = $u(id); if (!u) return; const s = document.createElement('span'); s.className = 'fl abil'; s.textContent = text; u.querySelector('.fx').appendChild(s); setTimeout(() => s.remove(), 1400); };

    async function play(ev) {
      switch (ev.k) {
        case 'start': applyHp(ev, true); break;
        case 'hit': {
          if (ev.abil) { abilPop(ev.a, ev.abil); log(`${nm(ev.a)} usa <i>${esc(ev.abil)}</i>`, 'abil'); await sleep(380); }
          flash(ev.a, ev.a === 'p' ? 'lunge-up' : 'lunge-down', 380); await sleep(200);
          flash(ev.t, 'hurt', 320);
          float(ev.t, `-${fmt(ev.d)}${ev.crit ? '!' : ''}${ev.em > 1 ? ' ▲' : ev.em < 1 ? ' ▼' : ''}`, ev.crit ? 'crit' : ev.lucky ? 'lucky' : ev.t === 'p' ? 'dmg-me' : 'dmg');
          applyHp(ev);
          log(`${nm(ev.a)} colpisce ${nm(ev.t)}: <b>-${fmt(ev.d)}</b>${ev.crit ? ' <u>critico!</u>' : ''}${ev.lucky ? ' <u>fortuna!</u>' : ''}${ev.em > 1 ? ' <span class="adv">vantaggio elementale</span>' : ev.em < 1 ? ' <span class="res">resistito</span>' : ''}${ev.abs ? ' <span class="res">(scudo)</span>' : ''}${ev.kill ? ` — <b>${esc(meta[ev.t].name)} cade</b>` : ''}`, ev.t === 'p' ? 'in' : 'out');
          await sleep(ev.kill ? 520 : 330); break;
        }
        case 'miss': flash(ev.t, 'dodge', 360); float(ev.t, 'Schivata', 'miss'); log(`${nm(ev.t)} schiva ${ev.abil ? esc(ev.abil) : 'l’attacco'} di ${nm(ev.a)}`, 'miss'); await sleep(360); break;
        case 'heal': applyHp(ev); float('p', `+${fmt(ev.amt)}`, 'heal'); log(`${nm('p')} recupera <b>${fmt(ev.amt)}</b> PV${ev.abil ? ` (${esc(ev.abil)})` : ''}`, 'heal'); await sleep(420); break;
        case 'shield': applyHp(ev); if (ev.abil) abilPop('p', ev.abil); float('p', `Scudo ${fmt(ev.amt)}`, 'shield'); log(`${nm('p')} alza uno scudo da ${fmt(ev.amt)}`, 'heal'); await sleep(420); break;
        case 'buff': if (ev.abil) abilPop('p', ev.abil); float('p', ev.text, 'buff'); log(`${nm('p')}: ${esc(ev.text)}`, 'heal'); await sleep(400); break;
        case 'status': float(ev.t, ev.text, 'status'); log(`${nm(ev.t)}: ${esc(ev.text)}`, 'status'); await sleep(280); break;
        case 'skip': float(ev.a, 'Stordito', 'status'); log(`${nm(ev.a)} salta il turno`, 'status'); await sleep(300); break;
        default: break;
      }
    }
    function finish(last) {
      applyHp(last); S.skipped = true;
      const win = f.win;
      const end = root.querySelector('.b-end'); end.hidden = false;
      end.innerHTML = `<div class="b-result ${win ? 'win' : 'lose'}">${win ? 'VITTORIA' : 'SCONFITTA'}</div>
        <p class="b-sub">${win ? (f.kind === 'boss' ? 'Il boss è caduto!' : 'Il nemico è sconfitto.') : (f.kind === 'boss' ? 'Il boss resiste. Rafforza il tuo eroe e riprova.' : 'Ricompense ridotte: potenzia il tuo equipaggiamento.')}</p>
        <button type="button" class="btn btn-primary btn-lg" data-b="done">Continua</button>`;
      root.querySelector('.b-ctl').hidden = true;
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]'); if (!b) return; e.stopPropagation();
      const v = b.dataset.b;
      if (v === 'done') { closeBattle(); resolve(); return; }
      if (v === 'skip') { S.skipped = true; if (S.cancel) S.cancel(); return; }
      S.speed = Number(v) || 1; root.querySelectorAll('.b-ctl button[data-b]').forEach((x) => x.classList.toggle('on', x.dataset.b === v));
    });
    (async () => {
      await sleep(550);
      for (const ev of f.events) {
        if (S.skipped) break;
        if (ev.k === 'end') break;
        await play(ev);
      }
      if (!root) return;
      const last = f.events[f.events.length - 1];
      if (S.skipped && last) { log('— scontro riassunto —', 'status'); }
      await new Promise((r) => setTimeout(r, S.skipped ? 0 : 250));
      if (root) finish(last);
    })();
  });
}
