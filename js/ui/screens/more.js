// Schermata Altro: menu con Imprese, Grande Archivio, Compagni e cavalcature, e le impostazioni
import { VERSION, BUILD_NAME } from '../../core/version.js';
import { fmtNum } from '../../core/format.js';
import { ARCHIVE_LEVEL, claimableSteps, overallPct } from '../../systems/archive.js';
import { featsBadge } from '../../systems/feats.js';
import { canClaimFirstEgg, hatchStatus } from '../../systems/mounts.js';
import { COMP_SLOT_LEVELS } from '../../data/companions.js';
import { EGG_LEVEL } from '../../data/mounts.js';
import { ui } from '../uistate.js';
import { icon } from '../icons.js';
import { featsScreen } from './feats.js';
import { archiveScreen } from './archive.js';
import { teamScreen } from './team.js';
import { rebirthScreen } from './rebirth.js';
import { REBIRTH_LEVEL, roman } from '../../data/prestige.js';
const ROADMAP = [
  ['1', 'Fondamenta', 'Personaggio, missioni a timer, loot, zaino', true],
  ['1+', 'Eroi, punti statistica, illustrazioni', '15 aspetti, punti a ogni livello, disegni degli oggetti', true],
  ['2', 'Forgia', 'Forgiatura, potenziamento +1…+10, riforgiatura, fusione ibrida, smantellamento', true],
  ['3', 'Combattimento PvM', 'Scontri automatici con replay e boss di zona', true],
  ['3+', 'Abilità, equipaggiamento unico, compagni', '3 abilità per sottoclasse con effetti unici, armi e armature di sottoclasse, scudi, compagni e cavalcature', true],
  ['4', 'Livello 100 e zone 6-10', 'Dieci zone con 10 boss a meccaniche (fasi, evocazioni, attacchi caricati), zone sbloccate dai boss, Critico e Schivata a valore, 20 livelli di qualità dell’equipaggiamento', true],
  ['3++', 'Imprese e Grande Archivio', 'Obiettivi giornalieri, imprese a gradi, album di collezione con bonus', true],
  ['5', 'Economia e squadra', 'Punti statistica comprati con l’oro, missioni con orientamento e rischio, compagni con equipaggiamento proprio (scorri nella schermata Eroe), 7 stadi di equipaggiamento', true],
  ['5+', 'Oggetti bilanciati, dungeon e Torre', 'La rarità dà un bonus di livello (il livello conta di più), livelli di sfida dei boss, 10 super dungeon con oggetti Mitici, Torre infinita, 9 stadi di equipaggiamento', true],
  ['6+', 'Scavi a tempo e Ascesa', 'Scavi a tempo nella miniera (vena, pietra e durata, più slot), emblema dell’Ascesa visibile ovunque dopo la Rinascita', true],
  ['6', 'Miniera, pietre e Rinascita', 'Miniera dal livello 40, 8 pietre in 8 gradi (le fusioni possono fallire e perdere le pietre), incavi negli oggetti, elmi unici per sottoclasse, Rinascita al livello 100 con le Stelle', true],
  ['7', 'Torre infinita e dungeon', 'Piani a boss con leggendari ogni tot, dungeon a percorso con compagni', false],
  ['8', 'Account e cloud', 'Login e salvataggio online (Supabase)', false],
  ['9', 'Gilde', 'Creazione, magazzino, scambi (anche dei pezzi di altre sottoclassi), boss di gilda', false],
  ['10', 'PvP e Rinascita', 'Arena, guerre, prestigio, rifinitura grafica e audio', false],
];
export function teamBadge(state) {
  let n = canClaimFirstEgg(state) ? 1 : 0;
  for (const el of Object.keys(state.mounts.owned)) { const h = hatchStatus(state, el); if (h && h.ready) n += 1; }
  return n;
}
export const moreBadge = (state) => featsBadge(state) + (state.player.level >= ARCHIVE_LEVEL ? claimableSteps(state) : 0) + teamBadge(state);
function settings(state) {
  const st = state.stats; const tot = (st.wins || 0) + (st.losses || 0);
  return `<h2 class="section-title">Elementa</h2><section class="card"><p><b>Versione ${VERSION}</b> · ${BUILD_NAME}</p>
    <p class="muted small">Missioni completate: ${fmtNum(st.missionsDone)} · Scontri vinti: ${fmtNum(st.wins || 0)} su ${fmtNum(tot)} · Oggetti forgiati: ${fmtNum(st.crafted || 0)}</p>
    <button type="button" class="btn btn-ghost btn-sm" data-act="check-update">Controlla aggiornamenti</button></section>
    <h2 class="section-title">Come funziona</h2><section class="card howto">
      <p>1. Avvia una <b>missione</b>: il timer corre anche quando chiudi il gioco. A ogni riscossione affronti i <b>nemici</b> della zona.</p>
      <p>2. Avvia una missione scegliendo <b>su cosa puntare</b> (esperienza, oro, materiali o bottino) e, se vuoi, la modalità <b>rischiosa</b>. Il tuo eroe usa in automatico le <b>3 abilità</b> della sua sottoclasse (livello 1, 15 e 30). Scegli la <b>postura</b> e equipaggia gli oggetti migliori: arma, armatura (e scudo) cadono solo della <b>tua sottoclasse</b>.</p>
      <p>3. Salendo di livello le statistiche crescono da sole. I <b>punti statistica</b> si <b>comprano con l’oro</b> (ogni punto costa più del precedente): segui le ★ della tua build.</p>
      <p>4. Il <b>livello</b> di un oggetto conta più della rarità: una Comune di livello 80 batte una Leggendaria di livello 50. Nella <b>Forgia</b> crei, potenzi, riforgi e fondi oggetti. Sfida il <b>boss di zona</b>: ogni vittoria sblocca un <b>livello di sfida</b> più duro con oggetti di livello più alto. Dai <b>super dungeon</b> e dalla <b>Torre</b> (scheda Missioni) arrivano gli oggetti <b>Mitici</b>.</p>
      <p>5. <b>Livello ${ARCHIVE_LEVEL}</b>: Grande Archivio. <b>Livello ${EGG_LEVEL}</b>: uovo di cavalcatura. <b>Livello ${COMP_SLOT_LEVELS[0]}</b>: scegli per sempre il tuo compagno (il secondo al ${COMP_SLOT_LEVELS[1]}): ha il suo equipaggiamento e subentra quando cadi.</p>
      <p>6. Ogni giorno completa gli <b>obiettivi</b> e riscuoti le <b>imprese</b> per oro, esperienza e bonus.</p>
      <p class="muted small">Per provare il gioco più in fretta trovi la <b>Velocità test</b> in cima alla schermata Missioni.</p></section>
    <h2 class="section-title">Salvataggio</h2><section class="card">
      <p class="muted small">Il gioco salva da solo su questo dispositivo. Dalla Fase 4 avrai il salvataggio online.</p>
      <div class="btn-row wrap"><button type="button" class="btn btn-ghost btn-sm" data-act="export">Esporta salvataggio</button>
        <label class="btn btn-ghost btn-sm file-btn">Importa<input type="file" accept=".json,application/json" data-change="import" hidden></label>
        <button type="button" class="btn btn-danger btn-sm" data-act="reset">Cancella tutto</button></div></section>
    <h2 class="section-title">Roadmap</h2><section class="card roadmap">${ROADMAP.map(([n, t, d, done]) => `
      <div class="road ${done ? 'done' : ''}"><span class="road-n">${done ? icon('star') : n}</span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</section>`;
}
const back = (title) => `<button type="button" class="back-btn" data-act="more-go" data-to="menu">${icon('back')} Altro</button><h1 class="page-title">${title}</h1>`;
export function moreScreen(state) {
  const p = state.player;
  if (ui.more === 'feats') return back('Imprese e obiettivi') + featsScreen(state);
  if (ui.more === 'archive') return ui.arch ? archiveScreen(state) : back('Grande Archivio') + archiveScreen(state);
  if (ui.more === 'team') return back('Compagni e cavalcature') + teamScreen(state);
  if (ui.more === 'rebirth') return back('Rinascita') + rebirthScreen(state);
  if (ui.more === 'settings') return back('Impostazioni e info') + settings(state);
  const tile = (to, ico, name, sub, badge, locked) => `<button type="button" class="hub-tile ${locked ? 'locked' : ''}" data-act="more-go" data-to="${to}"><span class="hub-ico">${icon(locked ? 'lock' : ico)}</span><b>${name}</b><small>${sub}</small>${badge > 0 ? `<i class="badge pts">${badge}</i>` : ''}</button>`;
  return `<h2 class="section-title">Altro</h2><div class="hub">
    ${tile('feats', 'trophy', 'Imprese e obiettivi', 'Missioni giornaliere e imprese a gradi', featsBadge(state))}
    ${tile('archive', 'book', 'Grande Archivio', p.level >= ARCHIVE_LEVEL ? `Collezione ${overallPct(state)}% completata` : `Si sblocca al livello ${ARCHIVE_LEVEL}`, p.level >= ARCHIVE_LEVEL ? claimableSteps(state) : 0, p.level < ARCHIVE_LEVEL)}
    ${tile('team', 'paw', 'Compagni e cavalcature', p.level >= EGG_LEVEL ? 'Uovo, evoluzioni e alleati' : `Uovo al livello ${EGG_LEVEL}, compagni al ${COMP_SLOT_LEVELS[0]}`, teamBadge(state), p.level < EGG_LEVEL)}
    ${tile('rebirth', 'rebirth', 'Rinascita', state.rebirth.count ? `Ascesa ${roman(state.rebirth.count)} · Stelle: ${state.rebirth.stars}` : p.level >= REBIRTH_LEVEL ? `Stelle: ${state.rebirth.stars} · pronta!` : `Si sblocca al livello ${REBIRTH_LEVEL}`, p.level >= REBIRTH_LEVEL ? 1 : 0, p.level < REBIRTH_LEVEL && !state.rebirth.count)}
    ${tile('settings', 'more', 'Impostazioni e info', 'Come funziona, salvataggio, roadmap', 0)}</div>
    <p class="muted small center" style="margin-top:14px">v${VERSION}</p>`;
}
