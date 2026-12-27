# PitchLab – Scheda progetto (da allegare quando si riprende il lavoro)

## Cos'è
App per allenatori e match analyst di calcio. È una web app installabile (PWA) che funziona su PC, iPhone e Android ed è pubblicata su GitHub Pages (repository `pitchlab`).
- Lingua: solo italiano.
- Colori "Campo notturno": verde #16A34A, lime #A3E635, grafite #0F172A, bianco.
- I dati restano sul dispositivo (localStorage, chiave `pitchlab_data_v1`), con backup JSON esportabile e importabile. Dalla v5 si può **facoltativamente** accedere con un account e condividere la squadra con lo staff tramite Supabase (vedi sezione "Servizio online"). Senza account l'app funziona come prima, anche offline.

## Come riprendere il lavoro
Allegare come file singoli (niente zip): `core.js`, `home.js`, `rosa.js`, `allenamenti.js`, `esercizi.js`, `partite.js`, `pdf.js`, `import.js`, `config.js`, `sync.js`, `account.js`, `squadre.js`, `main.js`, `exercises.js`, `diagrams.js`, `style.css`, `index.html`, `sw.js` e questo file (`pdf.min.mjs` e `pdf.worker.min.mjs` non servono: sono librerie fisse). Se la chat non accetta `.js` o `.md`, aggiungere `.txt` al nome.

## File
| File | Contenuto |
|---|---|
| index.html | Struttura, barra in alto, menu in basso, area di stampa |
| style.css | Grafica, compresa la grafica del PDF |
| core.js | Nucleo: costanti (categorie, ruoli, moduli), dati e salvataggio, stato, interfaccia di base (schede, toast), registro azioni `ACT` |
| home.js | Squadra, Home (saluto per ruolo, disponibili, impegni, staff), Impostazioni (backup, aggiornamenti, account), backup |
| rosa.js | Rosa, scheda giocatore, test |
| allenamenti.js | Allenamenti, allenamenti pronti, presenze, valutazioni, scelta esercizi |
| esercizi.js | Libreria esercizi, editor degli schemi, immagini (IndexedDB) |
| partite.js | Partite: formazione, avversari, tattica, gara, immagini da condividere, Campionato (Tuttocampo) |
| pdf.js | PDF dell'allenamento creato nell'app |
| import.js | Importazione di un allenamento da PDF (pdf.js + OCR) |
| config.js | Indirizzo e chiave PUBBLICA del progetto Supabase (mai la chiave service_role) |
| sync.js | Servizio online senza librerie esterne: accesso, rinnovo sessione, sincronizzazione con unione a tre vie, staff, inviti. Oggetto globale `Sync` |
| account.js | Schermate Account/Staff/Inviti/Permessi, controllo permessi (`Perm`, anche stagione archiviata = sola lettura), albero dello staff (`staffCard()`), riquadro `accountCard()` |
| squadre.js | Registro delle squadre sul dispositivo (`Reg`): cambio squadra, nuova squadra, nuova stagione, archivio e storico, entra con codice, rimozione dal dispositivo |
| pitchlab_v6_database.sql | Script SQL v6 per Supabase (stagioni, archivio in sola lettura, bucket immagini). Si esegue una volta dopo quello della v5 |
| main.js | Avvio: gestione dei clic (con controllo permessi), campi, tastiera, service worker (va caricato per ultimo) |
| exercises.js | 158 esercizi e 16 allenamenti pronti |
| diagrams.js | Motore degli schemi grafici e schemi della libreria (158 su 158: tutti) |
| sw.js | Funzionamento offline: alzare la versione della cache a ogni aggiornamento (ora `pitchlab-v60`) |
| pdf.min.mjs, pdf.worker.min.mjs | Lettore PDF (pdf.js, licenza Apache 2.0) usato da "Importa da PDF" (non cambiano) |
| manifest.json, logo.svg, icon-192.png, icon-512.png, apple-touch-icon.png | Icona e installazione (non cambiano) |

## Stato: versione 6.0
**Dalla v2:**
- squadra;
- rosa;
- scheda giocatore (caratteristiche con radar, test, presenze, valutazioni);
- test di squadra;
- allenamenti pronti, personalizzati o ibridi con esercizi "Miei";
- presenze e valutazioni;
- libreria esercizi;
- partite con formazione e immagine da condividere;
- Home con backup.

**Novità della v3:**
1. **Indisponibili:** rientro previsto e motivo; avviso quando la data di rientro è superata; visibili in Rosa, Home, scheda giocatore e scelta della formazione.
2. **Partita con 4 schede:**
   - **Formazione:** giocatori trascinabili, numeri di maglia per singola partita (anche automatici), panchina, note.
   - **Avversari:** secondo campo con modulo, posizioni, numero e nome degli avversari, note.
   - **Tattica:** lavagna con le due squadre e tre fasi (Base, In possesso, Non possesso), ognuna con posizioni e frecce proprie; frecce in 4 colori, continue (passaggio) o tratteggiate (movimento); immagine da condividere.
   - **Gara:** durata, giornata, risultato, sostituzioni, gol con assist, cartellini, minutaggio automatico; a un rosso si può segnare subito il giocatore come squalificato.
3. **Concludi e archivia partita**, con la giornata. Le partite si dividono tra "In programma" e "Archiviate"; quelle passate e non concluse sono segnate "Da concludere".
4. **Scheda giocatore → Partite:** presenze, partite da titolare, minuti, gol, assist, gialli, rossi, minuti a partita.
5. **PDF dell'allenamento:** stampa o "Salva come PDF" con barra dei tempi, esercizi descritti, materiale da preparare e spazio per le note.
6. **Esercizi "Miei":** campo per un link video.
7. **Avviso "Nuova versione disponibile"** con pulsante Aggiorna.

**Novità della v4:**
1. **Schemi grafici degli esercizi** in stile lavagna: campo a strisce, squadre A (blu), B (rossa), jolly (giallo), portiere, mister, coni, palloni, sagome, porticine, porte, scalette, zone; passaggio (rosso continuo), movimento (nero tratteggiato), conduzione (nero ondulato).
   - 40 schemi pronti: tutti gli esercizi di Attivazione (a01-a12), Passaggio e controllo (p01-p14), Possesso e rondo (r01-r14).
   - Anteprima nella lista esercizi e schema grande nella scheda.
   - **Editor** per gli esercizi "Miei": 3 tipi di campo, 16 strumenti, frecce anche curve seguendo il dito, lettere sui giocatori, annulla, svuota. "Copia nei Miei" copia anche lo schema.
2. **Nuovo PDF** in stile scheda professionale: tabella orari (Tempo · Fase · Titolo · Min), schema a sinistra e testo a destra per ogni esercizio, inizio e durata di ogni blocco, materiale, note.
3. **Campionato (Tuttocampo):** in Partite → 🏆 Campionato, con i widget ufficiali di classifica, risultati e marcatori; scorciatoia in Home.
4. **Aggiornamenti:** in Home i pulsanti "Cerca aggiornamenti" e "Forza aggiornamento" (svuota la cache e ricarica senza toccare i dati).

**Novità della v4.5:**
- **52 nuovi schemi:** Dribbling e 1 contro 1 (d01-d12), Tiro e finalizzazione (t01-t14), Costruzione (c01-c14), Fase difensiva (f01-f12). Totale 92 su 158.
- **Nuovo PDF PitchLab** creato dall'app stessa (funziona anche da cellulare): intestazione scura con logo, riquadri riassuntivi, "linea del tempo" (altezza = intensità), programma, una scheda colorata per esercizio (schema a sinistra; organizzazione, svolgimento, regole e varianti a destra; giocatori, durata, intensità, materiale; spazio note), materiale da preparare, numeri di pagina. Alla fine: Condividi o salva / Scarica / Apri.
- **Importa da PDF** (Allenamenti → + Allenamento → Importa da PDF): legge il testo del PDF; se il PDF contiene solo immagini usa l'OCR (Tesseract.js, scaricato da internet al primo uso). Riconosce titolo, data, ora, blocchi ("Blocco 1 | Titolo (0'-20')"), area, giocatori, volume e descrizione, e ritaglia in automatico lo schema dalla pagina. Schermata di controllo con modifica dei campi, ritaglio manuale, scelta della parte e della categoria, suggerimento di un esercizio simile della libreria. Gli esercizi vengono salvati nei "Miei" con l'immagine.
- **Immagine negli esercizi "Miei":** dalla galleria o dalla fotocamera, compressa in automatico, salvata in IndexedDB (database `pitchlab_img`) e inclusa nel backup (campo `imgs`).
- "Forza aggiornamento" ora agisce solo su cache e service worker di PitchLab.

**Novità della v4.6:**
- **Codice diviso in moduli** (vedi tabella File). Regola: ogni modulo aggiunge le proprie azioni dei pulsanti con `Object.assign(ACT,{nomeAzione(el,id,v,pid){...}})`; i pulsanti usano `data-action="nomeAzione"`. L'ordine dei `<script>` in index.html conta: exercises, diagrams, core, … , main per ultimo. Ogni nuovo file va aggiunto anche all'elenco `FILES` di sw.js.
- **Tutti i 158 esercizi hanno lo schema**: aggiunti Pressing e transizioni, Partite a tema, Calci piazzati, Portieri, Atletica e Defaticamento (66 nuovi).
- Il vecchio file `app.js` non serve più.

**Novità della v5.0:**
- **Account** (email + password) con registrazione, conferma email, accesso, "password dimenticata", rinnovo automatico della sessione. Facoltativo: senza account l'app resta locale.
- **Squadra condivisa**: "Carica la squadra online" (diventi l'allenatore), "Entra con un codice" (staff), "Le tue squadre online" per collegare un nuovo dispositivo.
- **Sincronizzazione** PC ⇄ cellulare: 5 sezioni (squadra, rosa, allenamenti, esercizi "Miei", partite); invio automatico dopo ogni modifica, controllo ogni 60 s e al ritorno sull'app; funziona offline e invia al ritorno della rete; se due persone modificano insieme i dati vengono **uniti** (per elemento e per campo; sullo stesso campo vince la modifica locale).
- **Staff, ruoli e permessi**: ruoli allenatore, allenatore in seconda, preparatore atletico, preparatore dei portieri, match analyst, dirigente, collaboratore. Per ogni sezione: ✏️ Modifica / 👁️ Solo lettura / 🚫 Nascosto. Il creatore invita con un codice (8 caratteri, 7 giorni, monouso), cambia ruolo e permessi, rimuove persone. L'app nasconde schede e pulsanti non permessi; la vera protezione è nel database (RLS).
- Uscita dall'account: "tieni i dati" oppure "cancella i dati da questo dispositivo". Prima di sostituire dati locali con quelli online viene salvata una copia (`pitchlab_prelink_backup`).
- `sw.js` non mette più in cache le chiamate al servizio online.
- Collaudato con un finto Supabase locale (stesse regole RLS): 94 controlli automatici, nessun errore. **Non collaudato sul Supabase vero.**

**v5.1:** le richieste al servizio online hanno un tempo massimo (25 s; `TIMEOUT_MS` in config.js) invece di restare in attesa all'infinito; messaggi di errore più chiari (email non inviata, troppe richieste, nessuna risposta); in Account → Accedi/Registrati il pulsante «🔍 Verifica il collegamento al servizio» (`Sync.diagnose()`) dice se Supabase è raggiungibile, se la chiave è accettata e se la conferma email è attiva.

**Rete di sicurezza (index.html):** se l'app non mostra nulla entro 6 secondi o uno script dà errore, compare una schermata «PitchLab non è partita correttamente» con l'errore, il tasto «Riprova» e «Svuota la memoria dell'app e riparti» (toglie cache e service worker, NON i dati). Aggiunta dopo una segnalazione di schermata nera nell'app installata su iPhone, causa non individuata (non riproducibile nei test: Chromium, anche con file vecchi e nuovi mescolati).

**Novità della v6.0:**
- **Home più leggibile:** nella scheda in alto "Disponibili N/M" evidenziato (+ giocatori, allenamenti, partite, presenze medie, numero di indisponibili); backup, importazione e aggiornamenti spostati in **⚙️ Impostazioni** (bottone in alto a destra); in fondo l'albero dello staff (squadra online) o il riquadro Account (senza account).
- **Saluto per ruolo:** il mister vede "Mister <suo nome>"; gli altri "Ciao <nome>" + ruolo + squadra. Nome da `team_members.display_name` (il creatore può cambiarlo con ✏️ in Account → Staff).
- **Albero dello staff** visibile a tutti i membri (Home e Account): Mister in alto, gli altri sotto ordinati per ruolo, "tu" evidenziato.
- **Più squadre e stagioni:** bottone con il nome della squadra in alto → «Le mie squadre». Squadre raggruppate per serie (le annate della stessa squadra); si passa dall'una all'altra; «Nuova squadra»; «Entra con un codice» **aggiunge** la squadra senza sostituire quelle esistenti; le squadre online che non sono sul dispositivo compaiono con «Aggiungi».
- **Nuova stagione** (solo il creatore per le squadre online): stagione successiva proposta, scelta dei giocatori da portare (con caratteristiche e test, opzionale), esercizi "Miei" con immagini, archiviazione della stagione precedente, staff portato con ruoli e permessi (il creatore può inserire gli altri membri grazie alla policy `mem_ins`), creazione online.
- **Archivio:** «Archivia la stagione» = sola consultazione per tutti (banner in alto, pulsanti nascosti, scritture rifiutate anche dal database); «Riapri» la rimette modificabile. Alla chiusura viene salvato un riepilogo (giocatori, partite V/N/P, gol) usato nello **storico delle annate**.
- **Immagini degli esercizi sincronizzate** con Supabase Storage (bucket privato `exercise-images`, cartella per squadra): chi può modificare gli esercizi carica, gli altri scaricano; ogni immagine ha una chiave nuova quando cambia; le cancellazioni sono in coda. Se il bucket non esiste la sincronizzazione continua e in Impostazioni compare l'avviso.
- **Uscita dall'account:** «tieni i dati» (le squadre restano ma diventano locali) o «cancella tutto» (anche tutte le squadre sul dispositivo e le immagini).
- Collaudato con un finto Supabase locale (stesse regole RLS e Storage): 100+ controlli automatici. **Non collaudato sul Supabase vero.**

**Come sono salvati i dati sul dispositivo (v6):** la squadra aperta è in `pitchlab_data_v1` (campo `sid` = identificativo sul dispositivo) e `pitchlab_sync_v1` (collegamento online, con `sid`); le altre squadre sono in `pitchlab_slot_<sid>` ({data, st}); `pitchlab_reg_v1` è l'elenco (nome, categoria, stagione, serie, archiviata, tid, ruolo, riepilogo). Per una squadra online `sid` = id della squadra; per una locale `sid` = `l…`. Le immagini restano in IndexedDB `pitchlab_img` (chiave → dataURL), condivise da tutte le squadre.

## Servizio online (Supabase)
- Progetto `pitchlab` (regione Francoforte). Tabelle: `teams` (con `archived`, `series`, `summary`), `team_members`, `team_docs` (una riga per squadra e sezione, campo `rev` per il controllo versioni), `invites`; funzione `join_team`; bucket Storage `exercise-images`. Script: `pitchlab_v5_database.sql` poi `pitchlab_v6_database.sql` (entrambi rieseguibili).
- Nel codice stanno solo URL e chiave pubblica `sb_publishable_…` (config.js). La chiave `secret`/`service_role` e la password del database NON vanno mai nell'app né in GitHub.
- L'indirizzo dell'app deve essere in Supabase → Authentication → URL Configuration (Site URL e Redirect URLs).
- Per i test conviene disattivare "Confirm email" (Authentication → Sign In / Providers → Email): il servizio email predefinito ha limiti molto bassi sul numero di messaggi. Prima di pubblicare: SMTP personalizzato e conferma email riattivata.

## Limiti noti della v6.0
- Le squadre non aperte non si sincronizzano in background: si aggiornano quando le apri.
- Le immagini delle squadre rimosse dal dispositivo restano in IndexedDB (poco spazio, non vengono ripulite).
- Eliminazione dell'account, informativa privacy completa e email di conferma con servizio vero (SMTP) non ancora presenti: necessari prima di una pubblicazione aperta (dati di minorenni, anche sanitari come gli infortuni).
- Nessun aggiornamento in tempo reale: i cambiamenti degli altri arrivano entro ~1 minuto o riaprendo l'app.
- Se due persone modificano lo stesso campo insieme, vince la modifica locale.

## Da fare (in ordine)
1. **Privacy e pubblicazione:** elimina il mio account e i miei dati, informativa privacy e consensi, SMTP per la conferma email, controllo dei termini d'uso dei widget Tuttocampo.
2. **Descrizioni più ricche** degli esercizi della libreria (Organizzazione, Regole, Punti chiave, Varianti).
3. **Match Analyst:** eventi con timestamp e video, statistiche per giocatore, statistiche di stagione.
4. **Calendario settimanale** con allenamenti e partite insieme.
