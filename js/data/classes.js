// Sottoclassi: 3 per elemento, ognuna con 3 abilità (livello 1, 15 e 30) usate in automatico negli scontri.
// mods  = bonus passivi già attivi.   focus = statistiche consigliate (peso più alto = più importante).
// Campi di un'abilità: lv, cd (turni di ricarica), fx (effetto grafico), hits ('all' o numero di bersagli), mult / byCount (danno),
// repeat (colpi sullo stesso bersaglio), pierce, sureCrit, stun, slow, freeze, heal, shield, haste, regen, execute, cond.
export const ABILITY_LEVELS = [1, 15, 30];
export const SUBCLASSES = {
  tempesta: { id: 'tempesta', element: 'aria', name: 'Tempesta', role: 'Danno a raffica',
    passive: 'I colpi critici fanno il 15% di danno in più.', mods: { flatCRD: 15 },
    focus: { ATK: 3, CRT: 3, CRD: 3, VEL: 1 }, build: 'Danno puro: punta su Critico, Danno critico e Attacco.',
    abilities: [
      { name: 'Fulmine a Catena', lv: 1, cd: 3, fx: 'bolt', hits: 3, byCount: [1.1, 0.85, 0.7], text: 'Colpisce fino a 3 nemici (110% se ce n’è uno solo, 70% se sono tre).' },
      { name: 'Tempesta Statica', lv: 15, cd: 4, fx: 'storm', hits: 'all', mult: 0.5, stun: 0.25, text: 'Colpisce tutti i nemici al 50% con il 25% di probabilità di stordirli (non i boss).' },
      { name: 'Ira del Cielo', lv: 30, cd: 6, fx: 'bolt-big', hits: 1, mult: 2.6, sureCrit: true, pierce: 0.2, text: 'Un fulmine devastante: 260% di danno, sempre critico, ignora il 20% della Difesa.' }] },
  falco: { id: 'falco', element: 'aria', name: 'Falco', role: 'Schivata e velocità',
    passive: 'Schivata +100 valore.', mods: { flatSCH: 10 },
    focus: { VEL: 3, SCH: 3, CRT: 2, ATK: 2 }, build: 'Colpisci per primo e fatti mancare: Velocità e Schivata, con un po’ di Critico.',
    abilities: [
      { name: 'Picchiata', lv: 1, cd: 3, fx: 'dash', hits: 1, mult: 1, pierce: 0.3, execute: true, text: 'Ignora il 30% della Difesa; doppio colpo se il bersaglio ha meno del 30% di Vita.' },
      { name: 'Raffica di Piume', lv: 15, cd: 4, fx: 'feathers', hits: 1, mult: 0.55, repeat: 3, text: 'Tre colpi rapidi al 55% sullo stesso bersaglio.' },
      { name: 'Danza del Falco', lv: 30, cd: 6, fx: 'wind', hits: 1, mult: 1.2, haste: 3, text: 'Colpo al 120% e +20% Velocità e +10% Critico per 3 turni.' }] },
  cantore: { id: 'cantore', element: 'aria', name: 'Cantore del Vento', role: 'Buff e supporto',
    passive: 'Velocità +5%.', mods: { pctVEL: 5 },
    focus: { VEL: 3, FOR: 2, VIT: 2, SCH: 1 }, build: 'Supporto veloce: Velocità per agire spesso, Vita per reggere e un pizzico di Fortuna.',
    abilities: [
      { name: 'Canto di Gale', lv: 1, cd: 3, fx: 'song', hits: 1, mult: 0.9, haste: 3, text: '+20% Velocità e +10% Critico per 3 turni, con un attacco al 90%.' },
      { name: 'Ritornello Tagliente', lv: 15, cd: 4, fx: 'song-wave', hits: 'all', mult: 0.65, slow: 2, text: 'Onda sonora: tutti i nemici al 65% e rallentati per 2 turni.' },
      { name: 'Sinfonia della Tempesta', lv: 30, cd: 6, fx: 'storm', hits: 'all', mult: 0.8, haste: 3, heal: 0.08, text: 'Tutti i nemici all’80%, ti cura dell’8% e ti dà velocità per 3 turni.' }] },
  guardiano: { id: 'guardiano', element: 'terra', name: 'Guardiano', role: 'Tank', shield: true,
    passive: 'Danni subiti -10%.', mods: { dmgRed: 10 },
    focus: { VIT: 4, DEF: 4, ATK: 1 }, build: 'Muro vivente: Vita e Difesa prima di tutto.',
    abilities: [
      { name: 'Muro di Pietra', lv: 1, cd: 3, fx: 'wall', hits: 1, mult: 0.7, shield: 0.25, shieldT: 3, text: 'Scudo pari al 25% della Vita massima per 3 turni, con un attacco al 70%.' },
      { name: 'Colpo di Scudo', lv: 15, cd: 4, fx: 'impact', hits: 1, mult: 1.2, stun: 0.4, bossSlow: true, text: 'Colpo al 120% con il 40% di probabilità di stordire (rallenta i boss).' },
      { name: 'Bastione Eterno', lv: 30, cd: 6, fx: 'wall-big', hits: 1, mult: 0.8, shield: 0.4, shieldT: 4, heal: 0.1, text: 'Scudo del 40% per 4 turni, cura del 10% e un attacco all’80%.' }] },
  minatore: { id: 'minatore', element: 'terra', name: 'Minatore', role: 'Materiali e crafting',
    passive: '+15% materiali dalle missioni.', mods: { matPct: 15 },
    focus: { FOR: 3, ATK: 2, VIT: 2, DEF: 2 }, build: 'Cacciatore di tesori: la Fortuna fa cadere oggetti rari, il resto ti tiene in piedi.',
    abilities: [
      { name: 'Colpo Sismico', lv: 1, cd: 3, fx: 'quake', hits: 1, mult: 1.3, stun: 0.2, text: 'Colpo al 130% con il 20% di probabilità di stordire (non i boss).' },
      { name: 'Frana', lv: 15, cd: 4, fx: 'rocks', hits: 'all', mult: 0.7, pierce: 0.2, text: 'Una frana colpisce tutti i nemici al 70%, ignorando il 20% della Difesa.' },
      { name: 'Cuore della Montagna', lv: 30, cd: 6, fx: 'quake-big', hits: 1, mult: 2.2, stun: 0.35, heal: 0.08, text: 'Colpo al 220%, 35% di stordire e cura dell’8%.' }] },
  druido: { id: 'druido', element: 'terra', name: 'Druido', role: 'Rigenerazione', shield: true,
    passive: 'Cure ricevute +10%.', mods: { healPct: 10 },
    focus: { VIT: 4, DEF: 2, VEL: 1, FOR: 1 }, build: 'Resistenza e cura: tanta Vita per reggere a lungo.',
    abilities: [
      { name: 'Radici Vive', lv: 1, cd: 3, fx: 'vines', hits: 1, mult: 0.8, regen: 3, cond: { hpBelow: 0.85 }, text: 'Rigenera il 12% della Vita massima per 3 turni, con un attacco all’80%.' },
      { name: 'Spine Rampicanti', lv: 15, cd: 4, fx: 'thorns', hits: 1, mult: 1, slow: 2, text: 'Colpo al 100% che rallenta il bersaglio per 2 turni.' },
      { name: 'Fioritura Antica', lv: 30, cd: 6, fx: 'bloom', hits: 1, mult: 0.7, heal: 0.25, shield: 0.15, shieldT: 3, cond: { hpBelow: 0.7 }, text: 'Ti cura del 25%, scudo del 15% e un attacco al 70%.' }] },
  maremoto: { id: 'maremoto', element: 'acqua', name: 'Maremoto', role: 'Danno ad area',
    passive: 'Danno ad area +10%.', mods: { aoePct: 10 },
    focus: { ATK: 3, CRD: 2, CRT: 2, VIT: 1 }, build: 'Danno ad area: Attacco e colpi critici.',
    abilities: [
      { name: 'Onda Anomala', lv: 1, cd: 3, fx: 'wave', hits: 'all', byCount: [1, 0.75, 0.6], text: 'Colpisce tutti i nemici (100% se ce n’è uno, 60% se sono tre).' },
      { name: 'Gorgo', lv: 15, cd: 4, fx: 'whirl', hits: 1, mult: 1.6, slow: 2, text: 'Vortice sul bersaglio: 160% di danno e rallentamento.' },
      { name: 'Tsunami', lv: 30, cd: 6, fx: 'tsunami', hits: 'all', mult: 1.1, text: 'Un’onda gigantesca colpisce tutti i nemici all’110%.' }] },
  gelo: { id: 'gelo', element: 'acqua', name: 'Gelo', role: 'Controllo', shield: true,
    passive: 'I colpi hanno il 10% di probabilità di rallentare.', mods: { slowChance: 10 },
    focus: { VEL: 2, SCH: 2, ATK: 2, VIT: 2 }, build: 'Controllo: Velocità per rallentare per primo, Schivata per non farti toccare.',
    abilities: [
      { name: 'Prigione di Ghiaccio', lv: 1, cd: 3, fx: 'ice', hits: 1, mult: 0.8, freeze: true, text: 'Colpo all’80% che congela il bersaglio per 1 turno (rallenta del 30% i boss).' },
      { name: 'Tempesta di Neve', lv: 15, cd: 4, fx: 'blizzard', hits: 'all', mult: 0.55, slow: 3, text: 'Tutti i nemici al 55% e rallentati per 3 turni.' },
      { name: 'Zero Assoluto', lv: 30, cd: 6, fx: 'ice-big', hits: 1, mult: 1.8, freeze: true, shield: 0.2, shieldT: 3, text: 'Colpo al 180% che congela, con uno scudo del 20% per te.' }] },
  sorgente: { id: 'sorgente', element: 'acqua', name: 'Sorgente', role: 'Cura e bonus offline',
    passive: 'Ricompense offline +10%.', mods: { offlinePct: 10 },
    focus: { VIT: 3, SCH: 2, FOR: 2, DEF: 1 }, build: 'Cura e resistenza: Vita, Schivata e un po’ di Fortuna.',
    abilities: [
      { name: 'Fonte Vitale', lv: 1, cd: 3, fx: 'drops', hits: 1, mult: 0.8, heal: 0.10, cond: { hpBelow: 0.7 }, text: 'Ti cura del 10% (se sei sotto il 70%) e attacca all’80%.' },
      { name: 'Marea Montante', lv: 15, cd: 4, fx: 'drops-big', hits: 1, mult: 1, heal: 0.15, cond: { hpBelow: 0.6 }, text: 'Ti cura del 15% (se sei sotto il 60%) e colpisce al 100%.' },
      { name: 'Sorgente Eterna', lv: 30, cd: 6, fx: 'geyser', hits: 1, mult: 1, regen: 3, shield: 0.2, shieldT: 3, text: 'Rigenerazione per 3 turni, scudo del 20% e un attacco al 100%.' }] },
};
export const SUB_IDS = Object.keys(SUBCLASSES);
export const subclassesOf = (elementId) => Object.values(SUBCLASSES).filter((s) => s.element === elementId);
export const abilitiesFor = (subId, level) => SUBCLASSES[subId].abilities.filter((a) => level >= a.lv);
