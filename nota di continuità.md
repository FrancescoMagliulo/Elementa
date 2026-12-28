# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.11.0 · "Cavalcature con livelli, interfaccia riordinata, stadi 10-11". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se `/home/claude/elementa` non esiste più, l'utente allega il file di testo con il codice (≈520 KB, intestazioni `=== FILE: percorso ===`). NON si legge con office365_open (troppo grande): è nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'N più alto; **deve essere quello della 0.11**, rifatto dopo aver aggiornato). Si decodifica UTF-8 con BOM, si divide sulle intestazioni, si riscrive ogni file. I caratteri vengono doppiamente codificati: si riparano RIGA PER RIGA ricodificando ogni carattere con la tabella cp1252 (più i controlli C1 0x81/0x8d/0x8f/0x90/0x9d) e decodificando come UTF-8, poi `â‰ˆ`→`≈`, `â˜…`→`★`, `â†’`→`→`.
Comando PowerShell per l'utente (da PowerShell aperto nella cartella `Elementa`: barra dell'indirizzo → `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Peso atteso 0,3-2 MB. Le immagini si rigenerano dagli originali (fogli di sprite in /mnt/user-data/uploads, trovati per codice finale del nome file) con process_assets.py (fasi items, enemies, chars, gear, v011; fondo magenta + ritaglio a griglia). Gli asset della 0.10 (gems, ascension, mine) si rielaborano come in prep.py. Caricamento: copiare il contenuto della cartella `elementa` dello ZIP nella cartella del repository, GitHub Desktop → Commit → Push, poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100 + **+10 a ogni Rinascita** (fino a 150). **Niente "determinazione"**: il gioco deve essere difficile; ogni novità che dà forza va compensata ritarando i nemici.
- Pietre di peso "medio" (×1,5 con tutti gli incavi a grado 8); fusioni fallite perdono le 3 pietre. Scavi a tempo nella miniera. L'Ascesa deve vedersi (emblema, numero romano, cornice dorata).
- Compagni max 2, scelta definitiva, COMP_POWER 0,6. **Cavalcature (0.11): livelli 1-50, bonus e abilità**, "devono essere utili". Strumenti di test (Velocità ×10/×60/×600) restano da togliere prima di pubblicare (ora sono in Altro → Impostazioni → Strumenti di test).
- L'interfaccia deve essere ordinata e semplice da usare (richiesta dell'utente): schede e sezioni richiudibili invece di pagine lunghe.

## Novità v0.11.0
- **Cavalcature** (data/mounts.js, systems/mounts.js, ui/screens/mount.js): livello 1-50, 5 stadi illustrati (livelli 1/10/20/32/45; 15 immagini assets/mounts/<elemento>_1..5.webp). Salgono con il 9% dell'XP dell'eroe (30% di quella quota per le non in uso: MOUNT_XP_SHARE) o **nutrendole con oro** (cost 60·lv²+500 per il 30% dell'XP del livello). **Bonus** permanenti per elemento: Grifone (Attacco, Velocità, tempo missioni, Critico), Cinghiale (Difesa, danni subiti, bottino extra), Ippocampo (Vita, cure ricevute, Schivata, offline). **Abilità di battaglia dal livello 10**: Picchiata dall'alto (colpo di apertura, dal 4º stadio a tutti i nemici, dal 3º agisci per primo, +critico), Pelle di Roccia (scudo a inizio scontro), Marea Vitale (rigenerazione a ogni turno, scudo dal 4º stadio). Uova aggiuntive: serve una cavalcatura al livello 25. Salvataggi vecchi: stadio 1→livello 1, 2→12, 3→24. Una cavalcatura di livello 50 vale circa +24% di potenza più l'abilità.
- **Interfaccia riordinata**: Eroe a schede (Equip, Statistiche, Abilità, Cavalcatura; badge con i punti gratuiti), Missioni a schede (Missioni, Boss, Dungeon, Torre) con 3 passi (1 Dove, 2 Su cosa punti, 3 Quale missione), postura in una riga, Forgia e Miniera con sezioni richiudibili (helper `fold` e `segBar` in ui/components.js; stato in ui.fold), menu Altro raggruppato (Progressione, Squadra, Gioco), Compagni separati dalla Cavalcatura. Velocità test spostata in Impostazioni (il chip ×600 in alto apre le Impostazioni).
- **Livello massimo oltre il 100**: ogni Rinascita aggiunge 10 livelli (player.cap, CAP_PER_ASCENSION, CAP_MAX 150; progression.js). L'ultima zona (10) segue il livello dell'eroe oltre il 100 (zoneHi in combat.js). Livello oggetti fino a 150 (ILVL_CAP); Torre fino al livello nemici 150.
- **Stadi di equipaggiamento 10 e 11** (Draconico dal livello oggetto 101, Infinito dal 126): 9 armi, 9 armature, 9 elmi (e 6 scudi) per stadio (60 immagini). Qualità 30, 11 stadi (STAGE_STARTS 1,3,5,7,9,12,14,16,18,21,26).
- **Bilanciamento ritarato con le cavalcature** (harness con eroe buono + 2 compagni + pietre + cavalcatura al livello tipico di quel punto): zoneMul zone 5-10 = 2,2 / 2,18 / 2,2 / 2,25 / 2,35 / 2,48; bossZoneScale = 1,5 / 1,05 / 0,773 / 0,887 / 0,674 / 0,688 / 0,757 / 0,619 / 0,563 / 0,501 (≈45% di vittorie sul boss di ingresso, ≈50% sulle Incursioni). Dungeon alleggeriti (powerBase 0,66, powerPerFloor 0,035, bossMul 0,72: 19-37% di vittorie); Torre invariata.

## Test (tutti ok)
Logica 40+ controlli (cavalcature, abilità, tetto di livello, stadi 10-11, migrazione); browser 390 e 360 px: schede, sezioni, nutrimento, boss, missione, dungeon, Torre, Rinascita con tetto 110; nessun errore di console; pannello di errore all'avvio funzionante.

## Non fatto (da concordare)
- **Tre forme illustrate dell'eroe** (oggi effetti in codice); 30 immagini, id in TIER_ART di data/appearance.js.
- Bilanciamento sui numeri veri dell'utente: ultimi dati (livello 100, Potenza 4483, boss zona 10 sfida 5 ~30% con consigliata 4663) rilevati sulla 0.10; da rimisurare con la 0.11 (cavalcatura nuova).
- Poi: salvataggio cloud (Supabase), gilde, PvP, audio.

## File del progetto (≈590 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements, dungeons, mine, prestige
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track, dungeon, mine, prestige
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, mount, missions, dungeon, forge, mine, inventory, more, feats, archive, team, rebirth
assets/: icons 4, characters 48, items 40, gear 330, enemies 40, materials 12, mounts 15, dungeon 11, gems 8, ascension 6, mine 5

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
