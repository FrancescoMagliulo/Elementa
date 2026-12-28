// Zone e tipi di missione. I valori sono pensati per essere bilanciati con i test.
// La zona successiva si apre con il livello richiesto E il boss della zona precedente sconfitto (state.zoneMax).
export const ZONES = [
  { id: 1, name: 'Radura Cenere', minLv: 1, maxLv: 10, xp: 8, gold: 8, material: { id: 'cenere', name: 'Frammenti di Cenere' },
    desc: 'Un bosco bruciato dove le ombre non hanno smesso di camminare.', boss: 'Il Custode Spezzato', colors: ['#3b2216', '#120b08'] },
  { id: 2, name: 'Paludi Spezzate', minLv: 10, maxLv: 20, xp: 31, gold: 30, material: { id: 'muschio', name: 'Muschio Spettrale' },
    desc: 'Acque stagnanti e luci che ingannano i viaggiatori.', boss: 'La Madre delle Nebbie', colors: ['#1c3a2c', '#0a1410'] },
  { id: 3, name: 'Cripte del Sole Nero', minLv: 20, maxLv: 30, xp: 85, gold: 90, material: { id: 'polvere', name: 'Polvere di Sole Nero' },
    desc: 'Tombe di un culto antico che adorava l’astro spento.', boss: 'Il Sommo Sacerdote', colors: ['#2e1a4d', '#0d0816'] },
  { id: 4, name: 'Vette Tempestose', minLv: 30, maxLv: 40, xp: 170, gold: 240, material: { id: 'cristalli', name: 'Cristalli di Tempesta' },
    desc: 'Picchi battuti da fulmini che non si spengono mai.', boss: 'Il Titano del Tuono', colors: ['#1f3550', '#0a0f18'] },
  { id: 5, name: 'Abisso Sommerso', minLv: 40, maxLv: 50, xp: 295, gold: 600, material: { id: 'perle', name: 'Perle dell’Abisso' },
    desc: 'Una città inghiottita dal mare, dove qualcosa ti osserva.', boss: 'Il Sovrano Sommerso', colors: ['#0f3a45', '#050f13'] },
  { id: 6, name: 'Deserto delle Ossa', minLv: 50, maxLv: 60, xp: 460, gold: 1400, material: { id: 'sabbia', name: 'Sabbia d’Osso' },
    desc: 'Dune infinite sotto un sole morente, dove un faraone dimenticato attende ancora.', boss: 'Il Faraone Spezzato', colors: ['#5a3b12', '#1a1006'] },
  { id: 7, name: 'Foresta di Cristallo', minLv: 60, maxLv: 70, xp: 670, gold: 2400, material: { id: 'schegge', name: 'Schegge Prismatiche' },
    desc: 'Una foresta pietrificata in vetro e luce, dove ogni passo risuona come un cristallo che si spezza.', boss: 'Il Guardiano Prismatico', colors: ['#1d3a5c', '#080f1c'] },
  { id: 8, name: 'Fucine Infernali', minLv: 70, maxLv: 80, xp: 925, gold: 4000, material: { id: 'magma', name: 'Lingotti di Magma' },
    desc: 'Forge sotterranee dove il metallo fuso non si raffredda mai e i martelli battono da secoli.', boss: 'Il Signore della Fucina', colors: ['#5a1f0c', '#1a0803'] },
  { id: 9, name: 'Cittadella dei Cieli Caduti', minLv: 80, maxLv: 90, xp: 1235, gold: 6500, material: { id: 'piume', name: 'Piume del Cielo Caduto' },
    desc: 'Una fortezza celeste precipitata sulla terra, custodita dai suoi angeli corrotti.', boss: 'L’Arcangelo Caduto', colors: ['#4a3b1a', '#120d05'] },
  { id: 10, name: 'Trono dell’Eclissi', minLv: 90, maxLv: 100, xp: 1600, gold: 10000, material: { id: 'eclissi', name: 'Frammenti d’Eclissi' },
    desc: 'Oltre il cielo, dove il sole si spegne e un imperatore siede sul trono del nulla.', boss: 'L’Imperatore dell’Eclissi', colors: ['#2a1450', '#07040f'] },
];
export const ZONE_MAP = Object.fromEntries(ZONES.map((z) => [z.id, z]));
export const MAX_ZONE = ZONES.length;
export const MISSION_TYPES = [
  { id: 'rapida', name: 'Ricognizione', mins: 5, xpMul: 1, goldMul: 1, matMul: 1, rolls: 1, guarantee: null },
  { id: 'normale', name: 'Pattuglia', mins: 30, xpMul: 7, goldMul: 7, matMul: 3, rolls: 2, guarantee: null },
  { id: 'lunga', name: 'Incursione', mins: 120, xpMul: 30, goldMul: 30, matMul: 8, rolls: 3, guarantee: 'non_comune' },
  { id: 'spedizione', name: 'Spedizione', mins: 480, xpMul: 130, goldMul: 130, matMul: 20, rolls: 5, guarantee: 'raro' },
];
export const TYPE_MAP = Object.fromEntries(MISSION_TYPES.map((t) => [t.id, t]));
export const BASE_OFFLINE_CAP_H = 12;
export const MAX_TIME_REDUCTION = 40;
export const MAX_CYCLES_PER_CLAIM = 400;
export const MISSION_EVENTS = [
  { id: 'scrigno', text: 'Scrigno dimenticato: oro raddoppiato!', gold: 2 },
  { id: 'imboscata', text: 'Imboscata sventata: +50% esperienza.', xp: 1.5 },
  { id: 'mercante', text: 'Un mercante errante ti baratta materiali extra.', mat: 2 },
  { id: 'fango', text: 'Qualcosa brilla nel fango: un tiro di loot extra!', roll: 1 },
];
export const EVENT_CHANCE = 0.15;
export const ITEM_DROP_CHANCE = 0.7;
