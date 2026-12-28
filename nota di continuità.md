# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.10.0 · "Scavi a tempo e Ascesa". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se `/home/claude/elementa` non esiste più, l'utente allega il file di testo con il codice (≈500 KB, intestazioni `=== FILE: percorso ===`). NON si legge con office365_open (troppo grande): è nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'N più alto). Si decodifica UTF-8 con BOM, si divide sulle intestazioni, si riscrive ogni file. I caratteri vengono "doppiamente codificati" (Ã¨, â€™, â˜……): si riparano RIGA PER RIGA ricodificando ogni carattere con la tabella cp1252 (più i controlli C1 0x81/0x8d/0x8f/0x90/0x9d) e decodificando come UTF-8; le poche sequenze rimaste (â‰ˆ→≈, â˜…→★, â†’→→) con sostituzioni esplicite.
Comando PowerShell per l'utente (da PowerShell aperto nella cartella `Elementa`: barra dell'indirizzo → `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Peso atteso 0,3–2 MB. Le immagini si rigenerano dagli originali (fogli di sprite in /mnt/user-data/uploads, trovati per codice finale del nome file) con process_assets.py (fasi items, enemies, chars, gear; fondo magenta + ritaglio a griglia). Le immagini nuove della 0.10 (gemme, emblemi dell'Ascesa, icone scavi, illustrazioni Miniera/Rinascita) vanno elaborate come in prep.py (gems 2x4, ascension 2x3, mine 1x3). Caricamento: copiare il contenuto della cartella `elementa` dello ZIP nella cartella del repository, GitHub Desktop → Commit → Push, poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100, poi **Rinascita**. **Niente "determinazione"**: il gioco deve essere difficile; ogni novità che dà forza al giocatore va compensata ritarando i nemici.
- Pietre di peso "medio" (tutti gli incavi a grado 8 → potenza ≈ ×1,5). Le fusioni che falliscono **perdono le 3 pietre**.
- **Scavi a tempo** nella miniera (scelta di Francesco, stile Shakes & Fidget). L'**Ascesa deve vedersi**: chi rinasce non deve sembrare un normale livello 1.
- Compagni max 2, scelta definitiva, COMP_POWER 0,6. Strumenti di test (Velocità ×10/×60/×600) da togliere prima di pubblicare.

## Novità v0.10.0
- **Scavi a tempo** (data/mine.js, systems/mine.js, ui/screens/mine.js): si sceglie la vena (superficiale, profonda dal liv. miniera 5, abissale dal 12), la pietra su cui puntare (85%) e la durata (30 min, 2 h, 8 h: più è lunga più rende, ×0,8/×1/×1,3). Slot: 1, 2 al livello 8 della miniera, 3 al 15. Gradi: superficiale 1-3, profonda 2-4, abissale 3-5 (ogni pietra sale di grado con probabilità 1,5%·livello, max 2 volte); quantità: ore × (10+2·liv) × 1 / 0,35 / 0,12. Costo in oro: 1500·(1+liv)·ore^0,8 × 1/2,5/6 (altro sink d'oro). Vanno avanti offline; badge numerico sulla scheda Forgia quando uno scavo è pronto; scavi aggiunti anche a rescaleMissions (Velocità test). Il filone passivo resta ma vale il 35% (PASSIVE_SHARE).
- **Ascesa visibile** (data/prestige.js: ascTier, ascImage, roman; ui/components.js: ascBadge): dopo la prima Rinascita compaiono ovunque un **emblema** (6 livelli: 1ª bronzo, 2ª argento, 3ª-4ª oro, 5ª-6ª platino, 7ª-9ª cosmico, 10ª+ fenice), il **numero romano** (★ III) nella barra in alto e nella riga del livello, una **stella** accanto al nome, una **cornice dorata pulsante** attorno al ritratto con il nastro "★ Ascesa III", e il riquadro del personaggio ha un'ombra dorata. Schermata Rinascita con i 6 emblemi (accesi quelli raggiunti) e finestra celebrativa subito dopo aver rinato.
- **Illustrazioni**: 8 gemme dipinte (assets/gems), 6 emblemi (assets/ascension), 3 icone vena + illustrazioni Miniera e Rinascita (assets/mine). Le gemme in codice restano come ripiego se l'immagine manca.

## Test (tutti ok)
Logica scavi/Ascesa (20 controlli), regressioni su elmi, boss, dungeon, Torre, Archivio; browser a 390 e 360 px: scavo completo, ritiro, badge, emblemi nel ritratto, nessun errore di console, nessuno scroll orizzontale; pannello di errore all'avvio funzionante.

## Non fatto (da concordare)
- **Bilanciamento sui numeri veri di Francesco**: gli screenshot allegati (Potenza 3711, boss 2631 "~100%") sono ancora della **versione 0.7** (nessun livello di sfida, nessuna pietra). Servono screenshot della 0.9/0.10 (schermata Eroe e boss di una zona alta) per tarare.
- Nuovi stadi di equipaggiamento (10-11) e tetto di livello dopo la prima Rinascita, 3 forme illustrate dell'eroe (id in TIER_ART di data/appearance.js), nuove zone 11+ per i giri successivi.
- Poi: salvataggio cloud (Supabase), gilde, PvP, audio.

## File del progetto (≈525 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements, dungeons, mine, prestige
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track, dungeon, mine, prestige
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, missions, dungeon, forge, mine, inventory, more, feats, archive, team, rebirth
assets/: icons 4, characters 48, items 40, gear 270, enemies 40, materials 12, mounts 9, dungeon 11, gems 8, ascension 6, mine 5

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
