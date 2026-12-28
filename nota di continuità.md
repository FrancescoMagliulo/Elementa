# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.8.0 · "Oggetti bilanciati, sfide dei boss, dungeon e Torre". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se `/home/claude/elementa` non esiste più, l'utente allega il file di testo con il codice (≈400 KB, intestazioni `=== FILE: percorso ===`). NON si legge con office365_open (troppo grande): è nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'N più alto). Si decodifica UTF-8 con BOM, si divide sulle intestazioni, si riscrive ogni file e si riparano i caratteri doppi (Ã…, â€…) con sostituzioni esplicite (â€™→’, Ã¨→è, Ã‰→É, Â·→·…).
Comando PowerShell per l'utente (da PowerShell aperto nella cartella `Elementa`: barra dell'indirizzo → `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Peso atteso 0,3–2 MB. Le immagini si rigenerano dagli originali (fogli di sprite restano in /mnt/user-data/uploads) con process_assets.py (fondo magenta + ritaglio a griglia; fasi: items, enemies, chars, gear, comps, compfaces, gear2). Caricamento: copiare il contenuto della cartella `elementa` dello ZIP nella cartella del repository, GitHub Desktop → Commit → Push, poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100 poi **Rinascita**. **Niente "determinazione"**: il gioco deve essere difficile e richiedere strategia.
- Critico max 50% e Schivata max 40% "a valore". Punti statistica comprati con l'oro (costo crescente); reset = rimborso 50%.
- Compagni: max 2, scelta definitiva, equipaggiamento proprio (schermata Eroe: scorri a destra/sinistra), subentrano dopo la morte dell'eroe. **COMP_POWER = 0.6** (sono riserve, non eroi).
- **Il livello dell'oggetto conta più della rarità**: la rarità dà un bonus di LIVELLO (Non comune +2, Rara +5, Epica +8, Leggendaria +12, Mitica +20); una Comune di livello 80 batte una Leggendaria di livello 50. Mitico = 4 affissi + 2 effetti unici, cade solo da dungeon e Torre.
- 20 qualità di equipaggiamento in **9 stadi illustrati** (STAGE_STARTS 1,3,5,7,9,12,14,16,18: Iniziato, Veterano, Eroico, Ancestrale, Divino, Cosmico, Primordiale, **Eclisse**, **Origine**); ogni versione aggiunge 2 stadi.
- Pietre della Miniera (0.9): se falliscono **perdono le pietre usate**.

## Novità v0.8.0
- **Oggetti**: statistiche da livello + bonus di rarità (data/items.js: effLevel, statGrowth). I vecchi oggetti si ricalcolano da soli alla migrazione (campo `v: 2`). Nel dettaglio oggetto: "potenza livello".
- **Boss più duri e livelli di sfida** (data/enemies.js: challengeMul, bossDef; missions.js: fightBoss(state, zona, now, sfida)): ogni vittoria sblocca la sfida successiva (state.bossLevel / bossBest); più vita/attacco (+7% per livello), meccaniche più dure (cariche più frequenti, furia precoce, scudo dalla sfida 3, servitore in più dalla 6), oggetti di livello più alto e Leggendario alla prima vittoria di ogni livello. **bossZoneScale calibrato automaticamente** per dare ≈45% di vittoria a un eroe buono con 2 compagni all'ingresso della zona.
- **Super dungeon** (data/dungeons.js, systems/dungeon.js, ui/screens/dungeon.js): 10 portali (livello 10,20…100; si apre con livello + dungeon precedente battuto), da 6 a 15 piani; a ogni piano 2 porte (Scontro, Élite, Cura, Tesoro); la vita NON si ricarica (compagni subentrano, eroe salvato torna al 25%); boss finale duro; vittoria = tanta XP e oro, Epico + Leggendario e **Mitico alla prima vittoria** (poi 12%). 3 chiavi, una ogni 3 ore (anche offline). Ritirata = 50%.
- **Torre infinita**: un scontro per piano (la vita si ricarica), nemici sempre più forti, boss ogni 10 piani (Leggendario), Mitico ogni 50; 10 tentativi, uno ogni 10 minuti. Record in state.tower.best.
- Missioni: ora 3 sezioni (Missioni / Dungeon / Torre). Nuove imprese: dungeon, Torre, oggetti Mitici.
- Grafiche nuove: stadi **Eclisse** e **Origine** per 9 armi, 9 armature, 6 scudi; 10 portali (assets/dungeon/portal_N.webp); immagine della Torre (assets/dungeon/tower.webp).

## Test e bilanciamento (simulazioni)
- Con i pezzi reali dell'utente (livello 77, oggetti 40-80, +8 sull'arma) e i 2 compagni: boss zona 8 ≈ 23-48%, zone 9-10 ≈ 28-63% alla sfida 1, ≈ 10% alla sfida 2 e quasi 0% dalla 3 senza nuovi pezzi. Senza compagni l'eroe non batte il boss: i compagni fanno parte della build.
- Dungeon (eroe buono + compagni): vittorie 20-55% a seconda del portale. Torre: piano massimo mediano 25-75.
- Gli strumenti di test (Velocità ×10/×60/×600) restano da togliere prima di pubblicare.

## Prossime versioni
- **0.9**: **Miniera** (dal livello ~40, livelli 1-20, produce pietre anche offline; materiale "minerale" già in assets), 8 pietre (una per statistica) in 8 gradi, fusione di 3 pietre uguali con probabilità legata al livello della miniera, incastonatura con 0-3 incavi per rarità (anche sui compagni); elmi unici per sottoclasse; 2 stadi di equipaggiamento nuovi; 3 forme illustrate dell'eroe (oggi effetti in codice: id in TIER_ART di data/appearance.js).
- Poi: Rinascita, salvataggio cloud (Supabase), gilde (scambio dei pezzi di altre sottoclassi), PvP, audio.

## File del progetto (≈415 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements, dungeons
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track, dungeon
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, missions, dungeon, forge, inventory, more, feats, archive, team
assets/: icons 4, characters 48, items 40, gear 189, enemies 40, materials 12, mounts 9, dungeon 11

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
