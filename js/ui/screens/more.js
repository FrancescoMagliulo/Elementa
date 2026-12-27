// Schermata Altro: info, salvataggio, roadmap
import { VERSION, BUILD_NAME } from '../../core/version.js';
import { fmtNum } from '../../core/format.js';
import { icon } from '../icons.js';
const ROADMAP = [
  ['1', 'Fondamenta', 'Personaggio, missioni a timer, loot, zaino', true],
  ['1+', 'Eroi, punti statistica, illustrazioni', '15 aspetti, punti a ogni livello, disegni di tutti gli oggetti', true],
  ['2', 'Forgia', 'Forgiatura a timer, potenziamento +1…+10, riforgiatura, fusione ibrida, smantellamento', true],
  ['3', 'Combattimento PvM', 'Scontri automatici con replay nelle missioni e boss di zona (dungeon e torre in arrivo)', true],
  ['4', 'Account e cloud', 'Login e salvataggio online (Supabase)', false],
  ['5', 'Gilde', 'Creazione, magazzino, scambi, boss di gilda', false],
  ['6', 'PvP e guerre', 'Arena, guerre tra gilde, stagioni', false],
  ['7', 'Rinascita', 'Prestigio, rifinitura grafica e audio', false],
];
export function moreScreen(state) {
  const st = state.stats; const tot = (st.wins || 0) + (st.losses || 0);
  return `<h2 class="section-title">Elementa</h2><section class="card"><p><b>Versione ${VERSION}</b> · ${BUILD_NAME}</p>
    <p class="muted small">Missioni completate: ${fmtNum(st.missionsDone)} · Scontri vinti: ${fmtNum(st.wins || 0)} su ${fmtNum(tot)} · Oggetti forgiati: ${fmtNum(st.crafted || 0)}</p>
    <button type="button" class="btn btn-ghost btn-sm" data-act="check-update">Controlla aggiornamenti</button></section>
    <h2 class="section-title">Come funziona</h2><section class="card howto">
      <p>1. Avvia una <b>missione</b>: il timer corre anche quando chiudi il gioco. A ogni riscossione affronti i <b>nemici</b> della zona: se vinci prendi tutte le ricompense, se perdi solo il 40% di XP e oro.</p>
      <p>2. Scegli la <b>postura</b> (offensiva, bilanciata, difensiva) e <b>equipaggia</b> gli oggetti migliori: la Potenza ti dice se sono un upgrade.</p>
      <p>3. A ogni livello ricevi <b>4 punti statistica</b>: distribuiscili nella schermata Eroe, seguendo le ★ della tua build.</p>
      <p>4. Nella <b>Forgia</b> crei oggetti nuovi, li potenzi fino a +10, riforgi gli affissi, fondi oggetti di elementi diversi in un ibrido e smantelli gli scarti per ottenere materiali.</p>
      <p>5. Sfida il <b>boss di zona</b> per oggetti epici (e un leggendario la prima volta). Attiva <b>Ripeti</b> per accumulare progressi mentre sei via.</p>
      <p class="muted small">Per provare il gioco più in fretta trovi la <b>Velocità test</b> in cima alla schermata Missioni.</p></section>
    <h2 class="section-title">Salvataggio</h2><section class="card">
      <p class="muted small">Il gioco salva da solo su questo dispositivo. Dalla Fase 4 avrai il salvataggio online.</p>
      <div class="btn-row wrap"><button type="button" class="btn btn-ghost btn-sm" data-act="export">Esporta salvataggio</button>
        <label class="btn btn-ghost btn-sm file-btn">Importa<input type="file" accept=".json,application/json" data-change="import" hidden></label>
        <button type="button" class="btn btn-danger btn-sm" data-act="reset">Cancella tutto</button></div></section>
    <h2 class="section-title">Roadmap</h2><section class="card roadmap">${ROADMAP.map(([n, t, d, done]) => `
      <div class="road ${done ? 'done' : ''}"><span class="road-n">${done ? icon('star') : n}</span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</section>`;
}
