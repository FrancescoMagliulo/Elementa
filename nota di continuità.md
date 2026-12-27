# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.4.0 · "Scontri PvM, boss e forgia". Online su GitHub Pages (repository `Elementa`).

## Decisioni prese
- Dark fantasy epico, combattimento automatico con replay, PvP asincrono (Fase 6), gilde con scambi limitati (Fase 5), guerre settimanali.
- Frontend su GitHub Pages (HTML/CSS/JS moduli ES). Backend Supabase dalla Fase 4 (timer, loot, scontri, scambi e guerre calcolati dal server).
- Fazioni: Aria (missioni -10% tempo), Terra (+1 tiro loot dal liv. 10, forgia -10% costi), Acqua (offline 16h, +25%). 3 sottoclassi ciascuna.
- 4 punti statistica per livello (approvato dall'utente). Oggetti dell'elemento del personaggio: sintonia +10%.

## Novità v0.4.0
**Scontri PvM (js/systems/combat.js, js/ui/battle.js)**
- A ogni ciclo di missione c'è uno scontro automatico a turni (barra velocità). Rapida 1 nemico, Pattuglia 2, Incursione 2+1 élite, Spedizione 2+1 élite di livello +2.
- Sconfitta = solo 40% di XP e oro, meno bottino, niente loot garantito. Vittoria = ricompense complete.
- Replay animato a schermo intero (×1/×2/×4/Salta). Un solo ciclo: lo scontro parte subito alla riscossione. Più cicli (Ripeti): riepilogo vittorie/sconfitte + "Rivedi l'ultimo scontro".
- Postura (Offensiva +15% danno -10% DEF / Bilanciata / Difensiva) scelta nella schermata Missioni.
- Abilità firma delle 9 sottoclassi usate in automatico ogni 4 azioni; vantaggio elementale +25% / svantaggio -20%; critici, schivata, colpi fortunati (Fortuna).
- 5 zone × (3 nemici + boss) = 20 nemici illustrati (assets/enemies/z<zona>_<1|2|3|b>.webp), dati in js/data/enemies.js.
- **Boss di zona**: premi XP/oro/materiali + 2 oggetti (epico+; la prima volta un Leggendario). Riposo 30 min dopo la vittoria, 10 dopo la sconfitta.
- Stima di vittoria (%) accanto a ogni missione e al boss. Bilanciamento calibrato con simulazioni (equipaggiamento medio: Incursione ~60-80%, boss ~25-45%; equipaggiamento buono: 80-90% e 40-65%). Parametri in BALANCE / ENCOUNTERS (js/data/enemies.js).

**Forgia (js/systems/forge.js, js/ui/screens/forge.js)** — nuova scheda "Forgia"
- Forgiatura a timer (20 min): oggetto Raro+ del tipo scelto, livello della zona.
- Potenziamento +1…+10 (+8% alle statistiche base per livello; successo 100% fino a +5, poi 85/75/65/55/45%; dal +6 un fallimento scende di 1).
- Riforgiatura di un affisso (costo crescente; non per gli unici/ibridi).
- Fusione ibrida: 3 oggetti stessi tipo, ≥2 elementi → oggetto di rarità superiore, 2 affissi ereditati, 2 elementi (sintonia con entrambi).
- Smantellamento (singolo o per rarità) → materiali. Materiali con illustrazioni (assets/materials).
- Costi di forgia e potenziamento scalano con gli oggetti; Terra paga il 10% in meno.

## File del progetto (144)
index.html, manifest.json, sw.js · css/: theme, components, battle, animations · js/main.js
js/core: version, events, rng, format, storage, state · js/data: elements, classes, items, missions, appearance, stats, enemies
js/systems: progression, stats, allocation, loot, combat, missions, forge
js/ui: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate, battle
js/ui/screens: create, customize, hero, missions, forge, inventory, more
assets/: icons (4), characters (30), items (40), enemies (20), materials (6)

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere). Se si aggiungono file nuovi (js o immagini) va aggiornato l'elenco FILES nello script di controllo di index.html.

## Prossimi passi
1. Dungeon a piani e Torre infinita (PvM avanzato), world boss di gilda (Fase 5).
2. Più illustrazioni (varianti per ogni tipo di oggetto, altri nemici), effetti/animazioni per le abilità.
3. Fase 4: account e salvataggio cloud (Supabase) — necessario per gilde e PvP.
4. Strumenti di test (velocità ×10/×60/×600) da rimuovere prima della pubblicazione.

## Da ricordare
- Il sistema azzera spesso la cartella di lavoro: la nota e lo ZIP più recente servono per ripartire.
