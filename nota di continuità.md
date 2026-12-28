# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.7.0 · "Economia, missioni strategiche e squadra". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se in chat la cartella `/home/claude/elementa` non c'è più, l'utente allega il file di testo con il codice (≈350 KB), che ha intestazioni `=== FILE: percorso ===`. NON usare lo strumento di lettura documenti (il file è troppo grande): il file è disponibile nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'ultimo N). Si legge come UTF-8 con BOM, si divide sulle intestazioni e si riscrive ogni file; poi si riparano eventuali caratteri doppi (Ã…, â€…) ricodificando cp1252→utf-8 pezzo per pezzo.
Comando PowerShell per l'utente (aprire PowerShell dalla barra dell'indirizzo della cartella `Elementa` scrivendo `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Il file deve pesare 0,3–2 MB. Le immagini si rigenerano dagli originali (fogli di sprite, restano nella conversazione e in /mnt/user-data/uploads) con process_assets.py: key del fondo magenta + ritaglio a griglia (stadi: items, enemies, chars, gear, comps, compfaces).
Caricamento su GitHub: copiare tutto il contenuto della cartella `elementa` dello ZIP dentro la cartella del repository e usare GitHub Desktop (Commit → Push), poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100 poi **Rinascita** (prestigio). **Niente "determinazione"**: il gioco deve richiedere strategia.
- **Critico max 50% e Schivata max 40% "a valore"** (stile Shakes & Fidget): % = tetto × valore / (valore + 250 + 10 × livello).
- **Punti statistica (v0.7)**: ogni livello NON dà più punti (crescono da sole le statistiche di base). I punti si **comprano con l'oro**; ogni punto nella stessa statistica costa più del precedente e cresce col livello (js/systems/allocation.js: goldPerLevel, pointCost). Reset = rimborso 50% dell'oro. I punti non spesi dei vecchi salvataggi diventano "punti gratuiti" (banca, player.freePoints).
- **Missioni**: 6 tipi che si sbloccano salendo di livello dentro la zona (Spedizione +2, Caccia all'Élite +3, Assedio +6), 5 **orientamenti** (Equilibrata, Esperienza, Oro, Materiali, Bottino) e modalità **Rischiosa** (dal +3 livello: +50% ricompense, +1 tiro, nemici +3 livelli; se perdi solo il 20%). Dati in js/data/missions.js (ORIENTATIONS, RISK).
- **Compagni (v0.7)**: se ne scelgono **al massimo 2, scelta DEFINITIVA** (non cambiabili); primo al livello 30, secondo al 40; costo 3000 oro + 30 Polvere di Sole Nero. Hanno **equipaggiamento proprio** (starter Raro, poi lo gestisce l'utente): schermata Eroe con barra personaggi e **scorrimento a destra/sinistra**. I punti statistica dei compagni si distribuiscono da soli (build della sottoclasse). Subentrano quando l'eroe cade, una volta per scontro, in boss, Incursioni, Spedizioni, Cacce, Assedi. Pezzi di sottoclasse: dal livello 30 il 25% dei pezzi unici (arma/armatura/scudo) cade per i compagni; se non sono i tuoi né dei tuoi compagni non si possono usare.
- Equipaggiamento di sottoclasse: arma, armatura, scudo (Guardiano, Druido, Gelo). **20 qualità** (una ogni 5 livelli oggetto) in **7 stadi illustrati**: Iniziato, Veterano, Eroico, Ancestrale, Divino, **Cosmico**, **Primordiale** (STAGE_STARTS = 1,3,6,9,12,15,18). Ogni versione aggiunge 2 stadi illustrati.
- Zone: la successiva si apre con livello + boss della precedente battuto (state.zoneMax).
- Pietre della Miniera (0.8): se falliscono **perdono le pietre usate**.

## Novità v0.7.0
- Economia a oro per i punti statistica, crescita di base più alta (VIT +15, ATK +2,7, DEF +1,6, VEL +0,6 per livello).
- Missioni strategiche (orientamenti, rischio, sblocchi per livello). Riepilogo e stima di vittoria tengono conto di orientamento e rischio.
- Compagni con equipaggiamento, scelta definitiva, 9 ritratti e volti nuovi (assets/characters/comp_<sottoclasse>.webp e _face.webp), forgia/potenziamento anche sugli oggetti dei compagni.
- Armi e armature Cosmico e Primordiale per le 9 sottoclassi (+ 6 scudi). Aggiornata anche la roadmap in-game.
- Bilanciamento (simulazioni, equipaggiamento medio, 35% dell'oro speso nei punti): Incursione ~45-60%, boss ~17-40%.

## Prossime versioni
- **0.8**: **Miniera** (dal livello ~40, livelli 1-20, produce pietre anche offline, materiale "minerale" già in assets), 8 pietre (una per statistica) in 8 gradi, fusione di 3 pietre uguali con probabilità legata al livello della miniera, incastonatura con 0-3 incavi per rarità (anche su equipaggiamento dei compagni); **Torre infinita** (boss ogni 10 piani, leggendario garantito). Nuove grafiche: 8 gemme + miniera + 2 stadi di equipaggiamento (Stellare/Eterno) + elmi unici.
- **0.9**: Dungeon a percorso con i compagni, Rinascita (prestigio), 3 forme illustrate dell'eroe (oggi sono effetti in codice: alone, particelle, rune; servono 30 immagini, id in TIER_ART di data/appearance.js).
- Poi: salvataggio cloud (Supabase), gilde (scambio dei pezzi di altre sottoclassi), PvP, audio. Strumenti di test (Velocità ×10/×60/×600) da togliere prima di pubblicare.

## File del progetto (≈360 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js (include lo scorrimento touch)
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero (eroe e pagina compagno), missions, forge, inventory, more, feats, archive, team
assets/: icons 4, characters 57, items 40, gear 147, enemies 40, materials 12, mounts 9

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
