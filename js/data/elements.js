// Gli elementi del gioco. Per aggiungerne uno nuovo (es. Fuoco) basta aggiungerlo qui
// e creare le sue sottoclassi in classes.js e i suoi aspetti in appearance.js.
export const ELEMENTS = {
  aria: { id: 'aria', name: 'Aria', color: '#cfe3ff', glow: '#7fb0ff', tagline: 'Velocità, critici, evasione',
    story: 'Cavalca le tempeste e colpisci prima che il nemico si accorga di te.',
    passiveName: 'Vento Favorevole', passiveText: 'Le missioni durano il 10% in meno.',
    bonusText: '+10% Velocità · +50 valore Critico', playstyle: 'Per chi apre spesso il gioco: più missioni, più scatti rapidi.',
    mods: { timeRed: 10, pctVEL: 10, flatCRT: 5 }, levelMods: [], beats: 'acqua', weakTo: 'terra' },
  terra: { id: 'terra', name: 'Terra', color: '#b9c97a', glow: '#8fae4a', tagline: 'Resistenza, crafting, difesa',
    story: 'Radici profonde e pietra antica: nulla ti smuove, tutto ciò che raccogli cresce.',
    passiveName: 'Fondamenta', passiveText: 'Dal livello 10 ottieni un tiro di loot extra a ogni missione, e la forgia costa il 10% in meno.',
    bonusText: '+10% Vita · +10% Difesa', playstyle: 'Per chi ama loot e crafting: più bottino da ogni missione.',
    mods: { pctVIT: 10, pctDEF: 10, craftRed: 10 }, levelMods: [{ lv: 10, mods: { extraRolls: 1 } }], beats: 'aria', weakTo: 'acqua' },
  acqua: { id: 'acqua', name: 'Acqua', color: '#6fd6e8', glow: '#2fb7d6', tagline: 'Adattamento, cura, controllo',
    story: 'La marea lavora anche quando dormi: i tuoi progressi non si fermano mai.',
    passiveName: 'Marea', passiveText: 'Il limite dei progressi offline passa da 12 a 16 ore e le ricompense raccolte offline valgono il 25% in più.',
    bonusText: '+5% Vita · +50 valore Schivata', playstyle: 'Per chi gioca poco: il massimo rendimento anche da offline.',
    mods: { pctVIT: 5, flatSCH: 5, offlinePct: 25, offlineCapBonusH: 4 }, levelMods: [], beats: 'terra', weakTo: 'aria' },
};
export const ELEMENT_IDS = Object.keys(ELEMENTS);
