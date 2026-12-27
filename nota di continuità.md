# Progetto Elementa — nota di continuità (NON va caricata su GitHub)

**Stato:** v0.3.0 · "Punti statistica, aspetti e illustrazioni". Online su GitHub Pages (repository `Elementa`).

## Decisioni prese
- Dark fantasy epico, combattimento automatico con replay (Fase 3), PvP asincrono, gilde con scambi limitati, guerre settimanali.
- Frontend su GitHub Pages (HTML/CSS/JS moduli ES). Backend Supabase dalla Fase 4 (timer, loot, scambi e guerre calcolati dal server).
- Fazioni: Aria (missioni -10% tempo), Terra (+1 tiro loot dal liv. 10), Acqua (offline 16h e +25%). 3 sottoclassi ciascuna.
- Oggetti dell'elemento del personaggio: sintonia +10% alle statistiche. Zaino 40 slot. Ripeti: fino a 12h offline (16h Acqua).

## Novità v0.3.0
- **15 aspetti** (5 per fazione) + 7 colori aura + 9 titoli. Si cambiano quando si vuole da Eroe → "Personalizza aspetto" (anche il nome).
- **40 illustrazioni di oggetti** (assets/items/<slot>_<n>.webp): 8 armi, 5 elmi, 5 armature, 4 guanti, 4 stivali, 4 amuleti, 4 anelli, 6 reliquie. Il numero n = posizione del nome in SLOTS[].names (js/data/items.js).
- **Punti statistica**: 4 per livello (js/data/stats.js: POINTS_PER_LEVEL, perPoint, tetti, descrizioni). Anteprima prima di confermare, "Distribuisci consigliato" in base alla sottoclasse (campo `focus` in js/data/classes.js), azzeramento (la prima volta gratis, poi 40 oro × livello).
- **Tooltip** sul nome di ogni statistica (mouse: passaggio; telefono: tocco). js/ui/tooltip.js, usabile ovunque con data-tip.
- I vecchi salvataggi ricevono i punti in base al loro livello.

## File del progetto (113)
index.html, manifest.json, sw.js
css/: theme.css, components.css, animations.css
js/main.js
js/core/: version, events, rng, format, storage, state
js/data/: elements, classes, items, missions, appearance, stats
js/systems/: progression, stats, allocation, loot, missions
js/ui/: app, actions, components, dom, icons, itemart, pwa, tooltip, uistate
js/ui/screens/: create, customize, hero, missions, inventory, more
assets/icons (4), assets/characters (15 aspetti × 2 = 30 file), assets/items (40)

## Per ogni nuova versione
Cambiare VERSION in js/core/version.js **e** in sw.js (devono coincidere). Se si aggiungono file nuovi, aggiornare anche l'elenco FILES nello script di controllo di index.html.

## Prossimi passi
1. Fase 2: forgia a timer, potenziamento +1/+10, riforgiatura affissi, fusione ibrida, smantellamento.
2. Altre illustrazioni (più varianti per slot: ogni nome di oggetto ha 1 disegno), illustrazioni di zone e boss.
3. Fase 3: combattimento automatico con replay (le statistiche per ora contano solo nella Potenza).
4. Bilanciamento dopo i test. Strumenti di test (velocità) da rimuovere prima della pubblicazione.

## Da ricordare
- Il sistema azzera spesso i file di lavoro: la nota e lo ZIP più recente servono per ripartire.
