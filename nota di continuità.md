# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.9.0 · "Miniera, pietre, elmi unici e Rinascita". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se `/home/claude/elementa` non esiste più, l'utente allega il file di testo con il codice (≈450 KB, intestazioni `=== FILE: percorso ===`). NON si legge con office365_open (troppo grande): è nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'N più alto). Si decodifica UTF-8 con BOM, si divide sulle intestazioni, si riscrive ogni file e si riparano i caratteri doppi (Ã…, â€…, â—†) con sostituzioni esplicite.
Comando PowerShell per l'utente (da PowerShell aperto nella cartella `Elementa`: barra dell'indirizzo → `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Peso atteso 0,3–2 MB. Le immagini si rigenerano dagli originali (fogli di sprite in /mnt/user-data/uploads) con process_assets.py (fondo magenta + ritaglio a griglia; fasi: items, enemies, chars, gear, comps, compfaces, gear2, helmets). Caricamento: copiare il contenuto della cartella `elementa` dello ZIP nella cartella del repository, GitHub Desktop → Commit → Push, poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100, poi **Rinascita**. **Niente "determinazione"**: il gioco deve essere difficile. Ogni novità che dà forza al giocatore va compensata ritarando i nemici.
- **Pietre: peso "medio"** = tutti gli incavi a grado 8 → potenza ≈ ×1,5. Le fusioni che falliscono **perdono le 3 pietre**.
- Livello oggetto > rarità (la rarità dà un bonus di livello). Oggetti oltre il livello del personaggio +12 funzionano solo in parte (levelFactor): serve per Rinascita e premi di sfida alti.
- Compagni max 2, scelta definitiva, COMP_POWER 0,6. Strumenti di test (Velocità ×10/×60/×600) da togliere prima di pubblicare.

## Novità v0.9.0
- **Miniera** (dal livello 40, livelli 1-20; scheda "Miniera" dentro la Forgia): produce pietre e minerale anche offline (10+2·liv pietre/ora, 6+2·liv minerale/ora, 6+0,5·liv ore massime). Si sceglie la pietra su cui puntare (70%). Si potenzia con oro + minerale (oro 25.000·liv²: serve da sink d'oro). **8 pietre** (Rubino ATK, Smeraldo VIT, Zaffiro DEF, Topazio VEL, Ametista CRT, Opale CRD, Acquamarina SCH, Ambra FOR) in **8 gradi** (PCT_G 0,6…6,1%). **Fusione 3→1**, successo 95…22% + 1%/livello miniera. Dati in js/data/mine.js, logica in js/systems/mine.js. Gemme disegnate in codice (SVG, ui/icons.js: gemIcon).
- **Incavi**: per rarità comune 0, non comune 1, rara 1, epica 2, leggendaria/mitica 3; si può forare un incavo in più (max 3) con oro. Togliere una pietra costa oro e la pietra torna in magazzino; vendendo/smantellando/fondendo un oggetto le pietre tornano. Funziona anche sugli oggetti dei compagni. I vecchi salvataggi ricevono gli incavi; chi ha già livello ≥ 40 riceve una miniera già avviata (livello 1-12) e 8 pietre per tipo di benvenuto (grado 1-5 secondo il livello).
- **Elmi unici** per sottoclasse (9 stadi illustrati: 81 immagini in assets/gear/<sub>_elmo_t1..9.webp, nuovo capitolo "Elmi" nell'Archivio). I vecchi elmi condivisi restano usabili da tutti.
- **Rinascita** (livello 100): torni al livello 1 e ottieni **Stelle** = 15 + 2·(somma delle sfide boss) + 4·portali + Torre/2 + 3·Mitici + 5·rinascite già fatte. Si tengono: imprese, Archivio, cavalcatura, compagni e il loro equipaggiamento, pietre, **oggetti Mitici + 2 a scelta** (portati nello zaino). Si perdono: livello, oro, punti, materiali, resto dell'equipaggiamento, zone, boss e sfide, dungeon, Torre; la miniera riparte da livello 1 (più alto con la Maestria mineraria). **Albero delle Stelle** (js/data/prestige.js): 8 bonus a 10 livelli (esperienza, oro, Vita, Attacco, Difesa, pietre estratte, materiali, Fortuna), costo 10·(1+0,6·n). **Ogni Rinascita rende i nemici +12%** (vita e attacco; variabile RING in combat.js, impostata da playerUnit).
- **Bilanciamento rifatto con le pietre**: BALANCE.zoneMul zone 4-10 = 1,6 / 2,0 / 1,95 / 1,9 / 1,95 / 2,0 / 2,0 e bossZoneScale ritarato con una taratura automatica (45% di vittoria per un eroe buono con 2 compagni e pietre tipiche: grado 2 zona 5, 3 zona 6, 4 zona 7, 5 zona 8-9, 6 zona 10, almeno 2 incavi per oggetto). Senza pietre le vittorie scendono a 13-44%: le pietre sono necessarie. Le zone 1-3 non cambiano.
- Imprese nuove: miniera, pietre estratte, grado delle pietre, rinascite.

## Cosa manca / prossimi passi
- **Illustrazioni non fatte in questa versione** (limite di generazioni del turno): immagine della miniera, della Rinascita e icone-gemma dipinte (le gemme sono SVG in codice). Da generare nella 0.10 e inserire come intestazione delle schermate (assets/mine/…).
- **0.10**: nuovi stadi di equipaggiamento (10-11) con un nuovo tetto di livello oggetto dopo la prima Rinascita, 3 forme illustrate dell'eroe, immagini miniera/Rinascita, bilanciamento sul campo con i dati dell'utente (potenza, win rate), eventuali nuove zone 11+ per i giri successivi.
- Poi: salvataggio cloud (Supabase), gilde (scambio dei pezzi di altre sottoclassi), PvP, audio.

## File del progetto (≈500 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements, dungeons, mine, prestige
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track, dungeon, mine, prestige
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, missions, dungeon, forge, mine, inventory, more, feats, archive, team, rebirth
assets/: icons 4, characters 48, items 40, gear 270, enemies 40, materials 12, mounts 9, dungeon 11

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
