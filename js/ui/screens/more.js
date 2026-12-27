// Schermata Altro: info, strumenti di test, salvataggio, roadmap
import { VERSION, BUILD_NAME } from '../../core/version.js';
import { fmtNum } from '../../core/format.js';
import { icon } from '../icons.js';

const ROADMAP = [
  ['1', 'Fondamenta', 'Personaggio, missioni a timer, loot, zaino', true],
  ['2', 'Equipaggiamento', 'Forgia, potenziamento, riforgiatura, fusione ibrida', false],
  ['3', 'Combattimento', 'Combattimenti automatici con replay, dungeon e boss', false],
  ['4', 'Account e cloud', 'Login e salvataggio online (Supabase)', false],
  ['5', 'Gilde', 'Creazione, magazzino, scambi, boss di gilda', false],
  ['6', 'PvP e guerre', 'Arena, guerre tra gilde, stagioni', false],
  ['7', 'Rinascita', 'Prestigio, rifinitura grafica e audio', false],
];

export function moreScreen(state) {
  const ts = state.settings.timeScale;
  const opt = (v, label) => `<option value="${v}" ${ts === v ? 'selected' : ''}>${label}</option>`;
  return `
  <h2 class="section-title">Elementa</h2>
  <section class="card">
    <p><b>Versione ${VERSION}</b> · ${BUILD_NAME}</p>
    <p class="muted small">Missioni completate: ${fmtNum(state.stats.missionsDone)}</p>
    <button type="button" class="btn btn-ghost btn-sm" data-act="check-update">Controlla aggiornamenti</button>
  </section>

  <h2 class="section-title">Come funziona</h2>
  <section class="card howto">
    <p>1. Avvia una <b>missione</b>: il timer corre anche quando chiudi il gioco.</p>
    <p>2. <b>Riscuoti</b> per ottenere esperienza, oro, materiali e bottino.</p>
    <p>3. <b>Equipaggia</b> gli oggetti migliori: la Potenza ti dice se sono un upgrade.</p>
    <p>4. Attiva <b>Ripeti</b> per accumulare progressi mentre sei via (12 ore, 16 per l'Acqua).</p>
  </section>

  <h2 class="section-title">Strumenti di test</h2>
  <section class="card">
    <label class="field">Velocità dei timer (solo per nuove missioni)
      <select data-change="timescale">
        ${opt(1, 'Normale (×1)')}${opt(10, '×10')}${opt(60, '×60')}${opt(600, '×600')}
      </select>
    </label>
    <button type="button" class="btn btn-ghost btn-sm" data-act="finish-all">Completa subito le missioni attive</button>
    <p class="muted small">Pensati per provare il gioco: li rimuoveremo prima della pubblicazione.</p>
  </section>

  <h2 class="section-title">Salvataggio</h2>
  <section class="card">
    <p class="muted small">Il gioco salva da solo su questo dispositivo. Dalla Fase 4 avrai il salvataggio online.</p>
    <div class="btn-row wrap">
      <button type="button" class="btn btn-ghost btn-sm" data-act="export">Esporta salvataggio</button>
      <label class="btn btn-ghost btn-sm file-btn">Importa<input type="file" accept=".json,application/json" data-change="import" hidden></label>
      <button type="button" class="btn btn-danger btn-sm" data-act="reset">Cancella tutto</button>
    </div>
  </section>

  <h2 class="section-title">Roadmap</h2>
  <section class="card roadmap">
    ${ROADMAP.map(([n, t, d, done]) => `
      <div class="road ${done ? 'done' : ''}"><span class="road-n">${done ? icon('star') : n}</span>
      <div><b>${t}</b><small>${d}</small></div></div>`).join('')}
  </section>`;
}
