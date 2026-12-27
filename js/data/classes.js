// Sottoclassi: 3 per elemento. "mods" sono i bonus passivi già attivi.
export const SUBCLASSES = {
  // ---------- ARIA ----------
  tempesta: {
    id: 'tempesta', element: 'aria', name: 'Tempesta', role: 'Danno a raffica',
    passive: 'I colpi critici fanno il 15% di danno in più.',
    mods: { flatCRD: 15 },
    ability: { name: 'Fulmine a Catena', text: 'Colpisce 3 bersagli, ciascuno al 70% del danno.' },
  },
  falco: {
    id: 'falco', element: 'aria', name: 'Falco', role: 'Schivata e velocità',
    passive: 'Schivata +10%.',
    mods: { flatSCH: 10 },
    ability: { name: 'Picchiata', text: 'Ignora il 30% della Difesa; doppio colpo se il bersaglio ha meno del 30% di Vita.' },
  },
  cantore: {
    id: 'cantore', element: 'aria', name: 'Cantore del Vento', role: 'Buff e supporto',
    passive: 'Velocità +5%.',
    mods: { pctVEL: 5 },
    ability: { name: 'Canto di Gale', text: '+20% Velocità e +10% Critico agli alleati per 3 turni.' },
  },
  // ---------- TERRA ----------
  guardiano: {
    id: 'guardiano', element: 'terra', name: 'Guardiano', role: 'Tank',
    passive: 'Danni subiti -10%.',
    mods: { dmgRed: 10 },
    ability: { name: 'Muro di Pietra', text: 'Scudo pari al 25% della Vita massima per 3 turni, provoca i nemici.' },
  },
  minatore: {
    id: 'minatore', element: 'terra', name: 'Minatore', role: 'Materiali e crafting',
    passive: '+15% materiali dalle missioni.',
    mods: { matPct: 15 },
    ability: { name: 'Colpo Sismico', text: 'Danno e 20% di probabilità di stordire per 1 turno.' },
  },
  druido: {
    id: 'druido', element: 'terra', name: 'Druido', role: 'Rigenerazione',
    passive: 'Cure ricevute +10%.',
    mods: { healPct: 10 },
    ability: { name: 'Radici Vive', text: 'Cura il 12% della Vita massima a un alleato per 3 turni.' },
  },
  // ---------- ACQUA ----------
  maremoto: {
    id: 'maremoto', element: 'acqua', name: 'Maremoto', role: 'Danno ad area',
    passive: 'Danno ad area +10%.',
    mods: { aoePct: 10 },
    ability: { name: 'Onda Anomala', text: 'Danno al 60% a tutti i nemici.' },
  },
  gelo: {
    id: 'gelo', element: 'acqua', name: 'Gelo', role: 'Controllo',
    passive: 'I colpi hanno il 10% di probabilità di rallentare.',
    mods: { slowChance: 10 },
    ability: { name: 'Prigione di Ghiaccio', text: 'Congela un bersaglio per 1 turno (rallenta i boss del 30%).' },
  },
  sorgente: {
    id: 'sorgente', element: 'acqua', name: 'Sorgente', role: 'Cura e bonus offline',
    passive: 'Ricompense offline +10%.',
    mods: { offlinePct: 10 },
    ability: { name: 'Fonte Vitale', text: 'Cura tutti gli alleati del 10% della Vita massima.' },
  },
};

export const subclassesOf = (elementId) =>
  Object.values(SUBCLASSES).filter((s) => s.element === elementId);
