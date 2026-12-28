# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.12.0 · "Armi per famiglia e firma, equipaggiamento Ascesi, zone 11-12 e nuove animazioni". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
Se `/home/claude/elementa` non esiste più, l'utente allega il file di testo con il codice (≈560 KB, intestazioni `=== FILE: percorso ===`). NON si legge con office365_open (troppo grande): è nel computer in `/mnt/user-data/uploads/elementa_codice N.txt` (usare l'N più alto; **deve essere quello della 0.12**, rifatto dopo aver aggiornato). Si decodifica UTF-8 con BOM, si divide sulle intestazioni, si riscrive ogni file. I caratteri vengono doppiamente codificati: si riparano RIGA PER RIGA ricodificando ogni carattere con la tabella cp1252 (più i controlli C1 0x81/0x8d/0x8f/0x90/0x9d) e decodificando come UTF-8 — **il filtro deve includere anche `ð`** (emoji a 4 byte, es. 🛡) oltre a `Ã Â â ï` — poi `â‰ˆ`→`≈`, `â˜…`→`★`, `â†’`→`→`.
Comando PowerShell per l'utente (da PowerShell aperto nella cartella `Elementa`: barra dell'indirizzo → `powershell`):
```
$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($PWD.Path.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Peso atteso 0,3-2 MB. Le immagini si rigenerano dagli originali (fogli di sprite in /mnt/user-data/uploads, trovati per codice finale del nome file) con process_assets.py (fasi items, enemies, chars, gear, v010, v012; fondo magenta + ritaglio a griglia). Caricamento: copiare il contenuto della cartella `elementa` dello ZIP nella cartella del repository, GitHub Desktop → Commit → Push, poi Ctrl+F5.

## Decisioni confermate
- Livello massimo 100 + 10 a ogni Rinascita (fino a 150). Niente "determinazione": il gioco deve essere difficile; ogni novità che dà forza va compensata ritarando i nemici.
- Pietre di peso "medio"; fusioni fallite perdono le 3 pietre. Scavi a tempo. L'Ascesa deve vedersi. Cavalcature con livelli. Interfaccia ordinata e semplice.
- **Armi (richiesta dell'utente)**: ogni *classe* (= elemento) ha la sua famiglia di armi e ogni *sottoclasse* una sua arma speciale (firma). Nuove animazioni di combattimento "sempre più fighe".
- Equipaggiamento Ascesi: più forte di quello normale e che non si spegne a livello 1 dopo la Rinascita.

## Novità v0.12.0
- **Armi per famiglia** (data/weapons.js): 12 tipi — Aria: scettro, pugnali, lira, **arco**; Terra: martello, piccone, bastone, **ascia**; Acqua: tridente, spada, verga, **lancia**. Ogni sottoclasse usa tutta la famiglia del suo elemento; il suo tipo nativo dà **Maestria** (+6% Attacco) e cade il 40% delle volte. L'oggetto arma ha `wt` (tipo) e NON ha più `sub`; tier/nome/immagine seguono il tipo (nomi per 11 stadi). Tratti nuovi: Precisa (arco: +30 Critico, +10% danno critico), Fendente (ascia: +8% Attacco, 25% di colpire un secondo nemico), Affondo (lancia: +6% Velocità, il primo colpo base è sempre critico; resta pronto se viene schivato). Immagini: tipi nativi riusano quelle della sottoclasse per stadio; arco/ascia/lancia hanno 3 aspetti (stadi 1-3, 4-7, 8-11) in assets/gear/<tipo>_<1-3>.webp. Fusione delle armi: stesso elemento. Compagni: usano le armi della famiglia del loro elemento; l'equipaggiamento iniziale è il tipo nativo. Migrazione: le armi vecchie diventano il tipo nativo della loro sottoclasse; le chiavi dell'Archivio non cambiano.
- **Armi firma** (9, una per sottoclasse, Mitiche, solo per quella sottoclasse; assets/gear/sig_<sub>.webp): Occhio del Ciclone, Zanna dell'Alba, Lira del Primo Suono, Il Frantumatore, Cuore di Filone, Radice Madre, Furia dell'Abisso, Lama dell'Inverno Eterno, Perla Madre. Effetti in SIGNATURES (versioni forti dei tratti, più cleave/leech/pierce/stun). Arrivano da: boss con sfida ≥6 (6%+1,5% per sfida, max 20%), portali 5 e 10 la prima volta (poi 5%), Torre ai piani multipli di 25 (35%). Costanti in data/prestige.js (SIG_DROP).
- **Equipaggiamento Ascesi** (nuova rarità, indice 6): bonus di livello +30 (Mitico +20) più +2 per ogni Rinascita oltre la prima trovata (item.asc), 4 incavi (gli altri max 3), 4 affissi + **3 effetti unici**. Esiste solo dopo la prima Rinascita: portali dal 3° (primo completamento garantito, poi 12%), boss con sfida ≥4 (8%+2% per sfida, max 30%), boss della Torre (20%; garantito ogni 50 piani). **Limite di livello più largo** per Mitici e Ascesi (TOP_SLACK 38 contro 12): un pezzo Ascesi di livello 100 al livello 1 rende circa un quarto. Si tengono sempre alla Rinascita (insieme ai Mitici). Pesano molto: boss zona 11 = 28% con 0 pezzi, 41% con 2, 65% con 4, 89% con 6 (ASC_DROP in data/prestige.js).
- **Zone 11 e 12** (Dominio dei Draghi, Cuore dell'Infinito): compaiono solo con l'Ascesa I e II (needRebirth, zoneVisible), richiedono anche livello 100/115 e il boss precedente. Nemici e boss illustrati (assets/enemies/z11_*, z12_*), materiali Scaglie di Drago e Frammenti d'Infinito (forgia: matTier fino a 12). La zona 12 segue il livello dell'eroe oltre il 130 (zoneHi); la Torre cicla su 12 zone. Taratura automatica con un eroe post-Rinascita realistico (pietre grado 7-8, cavalcatura 50, 2 compagni, Stelle, 2-4 pezzi Ascesi): zoneMul zone 11/12 = 2,72 / 3,32; bossZoneScale = 0,548 / 0,434 (≈47% boss, ≈50% Incursione). Zone 1-10 invariate (40-53%).
- **Animazioni di combattimento** (ui/fx.js, ui/battle.js, css/battle.css): colpo base con animazione per tipo di arma (raffica di tagli per i pugnali, freccia con scia, schianto con onda d'urto e crepe, fendente ad arco, affondo del tridente, lancia, taglio di spada, note, foglie, sfera d'acqua, artigli per i nemici); bagliore doppio per le armi firma; **colpo critico** con raggi, zoom e breve arresto; **colpo di grazia** con frammenti (versione più grande per i boss, con flash e vignetta); **ingresso del boss** (sipario rosso, nome, arrivo con onda); **abilità più forte** (ultima delle 3) con sipario scuro, raggio di luce, nome in grande e poi l'effetto normale.
- Correzioni: lo stile `.step` delle missioni (0.11) rompeva il layout dell'Archivio con uno scorrimento orizzontale (ora solo `h4.step`); icona dello scudo rovinata in battle.js; barra in alto con tanti simboli.

## Test (tutti ok)
Logica 40+ controlli (famiglie, drop, equipaggiamento di compagni, tratti in combattimento, firme, Ascesi, zone 11-12, Archivio con 141 voci armi, migrazione dalla 0.11); browser a 390 e 360 px: dettaglio armi, equip, etichette compagno, tessera e modale Ascesi (4 incavi, 3 unici), firma, boss con ingresso e mossa finale, zona 11 e boss 11, Torre, dungeon, miniera, Rinascita; nessun errore di console; pannello di errore all'avvio funzionante.

## Non fatto (da concordare)
- Zone 11-12 non hanno portali dungeon propri (i 10 portali restano); la Torre ora le include.
- Aspetti di arma di sottoclasse per le armi firma: una sola immagine (non cambia con lo stadio).
- **Tre forme illustrate dell'eroe** (oggi effetti in codice; 30 immagini, id in TIER_ART di data/appearance.js).
- Bilanciamento sui numeri veri dell'utente (le ultime schermate disponibili sono della 0.10/0.11); strumenti di test (Velocità) da togliere prima di pubblicare.
- Poi: salvataggio cloud (Supabase), gilde, PvP, audio, tutorial.

## File del progetto (≈620 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage (migrazioni), state · js/data: elements, classes, items, gear, **weapons**, missions, appearance, stats, enemies, art, companions, mounts, achievements, dungeons, mine, prestige
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track, dungeon, mine, prestige
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, mount, missions, dungeon, forge, mine, inventory, more, feats, archive, team, rebirth
assets/: icons 4, characters 48, items 40, gear 348, enemies 48, materials 14, mounts 15, dungeon 11, gems 8, ascension 6, mine 5

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere) e aggiornare l'elenco FILES nello script di controllo di index.html.
