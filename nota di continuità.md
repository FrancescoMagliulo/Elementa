# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.6.0 · "Livello 100, zone 6-10 e boss con meccaniche". Online su GitHub Pages (repository `Elementa`), caricato con GitHub Desktop.

## Come ripartire se la cartella di lavoro si azzera
L'utente non può allegare lo ZIP né 300 file. Si usa un unico file di testo con il codice (esclusi le immagini). Comando PowerShell (da incollare in PowerShell, anche da qualsiasi cartella):
```
$src = Join-Path $env:USERPROFILE 'OneDrive - MMI\Documenti\GitHub\Elementa'; $out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'elementa_codice.txt'; Get-ChildItem $src -Recurse -File | Where-Object { $_.Extension -in '.js','.css','.html','.json' -and $_.FullName -notmatch '\\\.git\\' } | ForEach-Object { "=== FILE: " + $_.FullName.Substring($src.Length + 1) + " ===" ; Get-Content $_.FullName -Raw } | Out-File $out -Encoding utf8
```
Il file ha intestazioni `=== FILE: percorso ===`; sono 60 file di codice (~600 KB). Le immagini si rigenerano dagli originali (fogli di sprite) che restano nella conversazione: script di elaborazione = process_assets.py (key del fondo magenta, ritaglio a griglia).
Attenzione: il file va letto come UTF-8 con BOM e può avere caratteri accentati "doppi" (Ã…): si riparano ricodificando cp1252→utf-8.

## Decisioni confermate
- Livello massimo **100** poi **Rinascita** (prestigio); Torre infinita e dungeon con oggetti leggendari "ogni tot".
- **Niente "determinazione"**: il gioco deve essere difficile e richiedere strategia e statistiche giuste.
- **Critico max 50% e Schivata max 40%, "a valore"** (stile Shakes & Fidget): la percentuale = tetto × valore / (valore + 250 + 10 × livello). A parità di valore scende salendo di livello, quindi bisogna continuare a investire. Gli oggetti mostrano "valore" (x10 rispetto alle vecchie %).
- Armi e armature con **un livello di qualità ogni 5 livelli** (20 qualità fino al 100), raggruppate in 5 stadi illustrati (1-3, 4-7, 8-11, 12-15, 16-20 → Iniziato, Veterano, Eroico, Ancestrale, Divino). **Ogni versione porta 2 nuovi stadi illustrati.**
- Le zone successive si aprono battendo il boss della precedente (state.zoneMax). I salvataggi vecchi mantengono le zone 1-5 già raggiunte.
- Compagni: livello 30, subentrano solo dopo la morte dell'eroe. Cavalcature sempre con l'eroe. Archivio a gradini. Scudi per Guardiano, Druido, Gelo. Equipaggiamento di sottoclasse solo per arma, armatura (e scudo); elmo unico ancora da fare. Gli oggetti di altre sottoclassi cadono dopo il livello 30 (25%).
- Strade A+B per l'eroe: 3 forme per aspetto + arma in mano (anche nel replay). La C (personaggio a strati) solo se il gioco funziona.
- Pietre della Miniera che FALLISCONO: chi fallisce **perde le pietre usate** (non scende di grado).

## Novità v0.6.0
- Livello 100; curva XP più lenta: xpToNext = 60·L^1.5·(1+L/20) (liv.50 ≈ 74.000, liv.100 ≈ 360.000). 4° slot missione al 50.
- **Zone 6-10** con 15 nemici nuovi + 5 boss illustrati: Deserto delle Ossa, Foresta di Cristallo, Fucine Infernali, Cittadella dei Cieli Caduti, Trono dell'Eclissi; 5 materiali nuovi (+ "minerale" per la Miniera, già in assets/materials).
- **Boss con meccaniche** (js/data/enemies.js, campo mech): attacco caricato annunciato un turno prima (la postura difensiva lo riduce del 30%), evocazioni a soglie di vita, scudi, furia, rigenerazione, debolezza elementale (+25%). Nel replay: avviso rosso, servitori che arrivano, banner di fase. Nella scheda Missioni: meccaniche elencate, Potenza consigliata (referencePower) vs la tua.
- **Eroe animato**: respira, l'arma oscilla e brilla (per rarità), tocca l'eroe per far partire un colpo con scintille. **3 forme per livello** (Novizio 1-33, Campione 34-66, Leggenda 67+): per ora con effetti in codice (alone, particelle, cerchio di rune). Le illustrazioni vere per forma (assets/characters/<id>_t2.webp, _t3.webp + id in TIER_ART di data/appearance.js) sono il prossimo passo: servono 30 immagini (10 fogli da 3 personaggi).
- **Equipaggiamento**: 2 nuovi stadi (Ancestrale, Divino) per 9 armi, 9 armature, 3 scudi (assets/gear/<sottoclasse>_<slot>_t4/t5.webp). L'immagine segue lo stadio; la "Qualità N/20" è nel dettaglio oggetto.
- Bilanciamento (simulazioni, equipaggiamento medio / buono): Incursione ~45-50% / 60-70%; boss ~25-40% / 40-50%. Parametri: BALANCE (zoneMul, bossZoneScale…) in data/enemies.js.

## Prossime versioni (concordate)
- **0.7**: Miniera (dal livello ~40, livelli 1-20, produce pietre anche offline), 8 pietre (una per statistica) in 8 gradi, fusione di 3 pietre uguali in una di grado superiore con probabilità legata al livello della miniera, incastonatura con 0-3 incavi per rarità; **Torre infinita** (boss ogni 10 piani, leggendario garantito). Nuove grafiche: 8 gemme + miniera + 2 stadi di equipaggiamento.
- **0.8**: **Dungeon** a percorso con compagni (leggendario a ogni completamento, limite giornaliero), **Rinascita**, elmi unici per sottoclasse, 2 stadi di equipaggiamento in più.
- Poi: salvataggio cloud (Supabase), gilde, PvP, audio.

## File del progetto (~300 con le immagini)
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage, state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, missions, forge, inventory, more, feats, archive, team
assets/: icons (4), characters (30), items (40), gear (105), enemies (40), materials (12), mounts (9)

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere). Aggiornare l'elenco FILES nello script di controllo di index.html quando si aggiungono file.
