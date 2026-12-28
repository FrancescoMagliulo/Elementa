# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.5.0 · "Abilità, equipaggiamento unico, compagni, cavalcature e Archivio". Online su GitHub Pages (repository `Elementa`).

## Decisioni confermate dall'utente
- Dark fantasy epico; scontri automatici con replay; PvP asincrono e gilde con scambi limitati (fasi 5-6); backend Supabase dalla Fase 4.
- 4 punti statistica per livello. Oggetti dell'elemento del personaggio: sintonia +10%.
- **Loot filtrato**: fino al livello 30 cade solo equipaggiamento della PROPRIA sottoclasse; dopo il 30 il 25% dei pezzi unici è di altre sottoclassi (conta per l'Archivio e per gli scambi di gilda, non si può equipaggiare).
- **Equipaggiamento unico per sottoclasse**: arma, armatura (e elmo, da fare). Guanti, stivali, amuleto, anello, reliquia sono condivisi. **Scudi** solo per Guardiano, Druido e Gelo (slot extra).
- **Compagni**: sbloccati al livello 30 (2° posto al 40); subentrano solo DOPO la morte dell'eroe (mai insieme), una volta per scontro, in boss/Incursioni/Spedizioni (dungeon e Torre da fare). **Cavalcature** sempre con l'eroe.
- **Grande Archivio** con bonus a gradini ogni 10% di un capitolo. Eroe che indossa l'equipaggiamento: strade A+B (3 versioni dell'eroe per aspetto + arma in mano, anche nel replay); la C (personaggio a strati) solo se il gioco funziona.

## Novità v0.5.0
- **Abilità**: 3 per sottoclasse (livello 1, 15, 30), usate in automatico (la più forte pronta). 27 abilità, ognuna con il suo effetto grafico disegnato in codice (js/ui/fx.js, 27 effetti: fulmini, onde, ghiaccio, rovi, crepe, piume, note musicali…). Arma in mano con oscillazione nel replay; tremolio sui critici.
- **Armi con carattere** (js/data/gear.js, WEAPON_TRAITS): Rapida (colpi doppi), Pesante (stordisce, più lenta), Perforante, Rigogliosa (cura), ecc. Scudi: Blocco, Corteccia, Brina.
- **Equipaggiamento illustrato**: 27 armi + 27 armature (9 sottoclassi × 3 livelli: Iniziato/Veterano/Leggendario, per ilvl <20 / 20-39 / 40+) + 9 scudi → assets/gear/<sottoclasse>_<slot>_t<1-3>.webp.
- **Cavalcature** (js/systems/mounts.js, data/mounts.js): uovo al livello 20, si schiude in 60 min, evolve al 30 e al 40 (Grifone/Cinghiale/Ippocampo, 9 illustrazioni in assets/mounts). Bonus sempre attivi. Si vede nel replay accanto all'eroe.
- **Compagni** (js/systems/companions.js): 9 compagni (uno per sottoclasse), reclutamento 3000 oro + 30 Polvere di Sole Nero, forza 50% di un eroe epico, livello = eroe -2.
- **Imprese e obiettivi** (js/systems/feats.js): 3 obiettivi giornalieri + bonus; 15 imprese a 3 gradi.
- **Grande Archivio** (js/systems/archive.js, livello 15): 7 capitoli (armi, armature, scudi, accessori, bestiario, cavalcature e compagni, aspetti), bonus permanenti a gradini + XP riscuotibile, 4 traguardi globali (25/50/75/100%).
- Scheda Altro ora è un menu (Imprese, Archivio, Compagni e cavalcature, Impostazioni). Toccare "Altro" riporta al menu.
- Eroe: nuova scheda Abilità, scudo come 9° slot, arma e scudo sovrapposti all'immagine, cornice/bagliore che cambia col set (livello 2 e 3).

## Cosa NON è ancora fatto (da concordare)
1. **3 versioni illustrate dell'eroe** (base/avanzata/epica) per i 15 aspetti: per ora il cambio di set si vede con bagliori e colori (codice). Le immagini vere vanno in assets/characters/<id>_t2.webp e _t3.webp e l'id va aggiunto a TIER_ART in data/appearance.js.
2. **Elmo unico per sottoclasse** (27 illustrazioni): l'elmo è ancora condiviso.
3. Dungeon a piani e Torre infinita (i compagni ci intervengono già, per ora solo in boss, Incursioni e Spedizioni).
4. Più illustrazioni per i pezzi condivisi (guanti, stivali, gioielli, reliquie), compagni con aspetto proprio (ora usano gli aspetti esistenti).
5. Bilanciamento definitivo (usare la stima di vittoria % in Missioni e segnalare dove ci si annoia o si resta bloccati). Strumenti di test (Velocità ×10/×60/×600) da rimuovere prima della pubblicazione.

## Bilanciamento attuale (simulazioni)
Equipaggiamento medio (1 prova per slot): Incursione ~50-80% di vittorie, boss ~25-45%. Equipaggiamento buono: 70-95% e 35-65%. Con un compagno schierato +10-30 punti. Parametri: BALANCE/ENCOUNTERS in js/data/enemies.js (zoneMul per zona), COMP_POWER in data/companions.js.

## File del progetto
index.html, manifest.json, sw.js · css/: theme, components, extras, battle, animations · js/main.js
js/core: version, events, rng, format, storage, state · js/data: elements, classes, items, gear, missions, appearance, stats, enemies, art, companions, mounts, achievements
js/systems: progression, stats, allocation, loot, combat, missions, forge, companions, mounts, archive, feats, acquire, track
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle, fx · js/ui/screens: create, customize, hero, missions, forge, inventory, more, feats, archive, team
assets/: icons (4), characters (30), items (40), gear (63), enemies (20), materials (6), mounts (9)

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere). L'elenco FILES nello script di controllo di index.html va aggiornato quando si aggiungono file nuovi (lo fa lo script di build).

## Da ricordare
- Il sistema azzera spesso la cartella di lavoro: la nota e lo ZIP più recente servono per ripartire. Caricare su GitHub trascinando le cartelle intere (o con GitHub Desktop).
