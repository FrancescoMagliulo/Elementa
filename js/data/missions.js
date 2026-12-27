// Zone e tipi di missione. I valori sono pensati per essere bilanciati con i test.
export const ZONES = [
  { id: 1, name: 'Radura Cenere', minLv: 1, maxLv: 10, xp: 10, gold: 8,
    material: { id: 'cenere', name: 'Frammenti di Cenere' },
    desc: 'Un bosco bruciato dove le ombre non hanno smesso di camminare.',
    boss: 'Il Custode Spezzato', colors: ['#3b2216', '#120b08'] },
  { id: 2, name: 'Paludi Spezzate', minLv: 10, maxLv: 20, xp: 40, gold: 30,
    material: { id: 'muschio', name: 'Muschio Spettrale' },
    desc: 'Acque stagnanti e luci che ingannano i viaggiatori.',
    boss: 'La Madre delle Nebbie', colors: ['#1c3a2c', '#0a1410'] },
  { id: 3, name: 'Cripte del Sole Nero', minLv: 20, maxLv: 30, xp: 120, gold: 90,
    material: { id: 'polvere', name: 'Polvere di Sole Nero' },
    desc: 'Tombe di un culto antico che adorava l’astro spento.',
    boss: 'Il Sommo Sacerdote', colors: ['#2e1a4d', '#0d0816'] },
  { id: 4, name: 'Vette Tempestose', minLv: 30, maxLv: 40, xp: 320, gold: 240,
    material: { id: 'cristalli', name: 'Cristalli di Tempesta' },
    desc: 'Picchi battuti da fulmini che non si spengono mai.',
    boss: 'Il Titano del Tuono', colors: ['#1f3550', '#0a0f18'] },
  { id: 5, name: 'Abisso Sommerso', minLv: 40, maxLv: 50, xp: 800, gold: 600,
    material: { id: 'perle', name: 'Perle dell’Abisso' },
    desc: 'Una città inghiottita dal mare, dove qualcosa ti osserva.',
    boss: 'Il Sovrano Sommerso', colors: ['#0f3a45', '#050f13'] },
];
export const ZONE_MAP = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const MISSION_TYPES = [
  { id: 'rapida',     name: 'Ricognizione', mins: 5,   xpMul: 1,   goldMul: 1,   matMul: 1,  rolls: 1, guarantee: null },
  { id: 'normale',    name: 'Pattuglia',    mins: 30,  xpMul: 7,   goldMul: 7,   matMul: 3,  rolls: 2, guarantee: null },
  { id: 'lunga',      name: 'Incursione',   mins: 120, xpMul: 30,  goldMul: 30,  matMul: 8,  rolls: 3, guarantee: 'non_comune' },
  { id: 'spedizione', name: 'Spedizione',   mins: 480, xpMul: 130, goldMul: 130, matMul: 20, rolls: 5, guarantee: 'raro' },
];
export const TYPE_MAP = Object.fromEntries(MISSION_TYPES.map((t) => [t.id, t]));

export const BASE_OFFLINE_CAP_H = 12;
export const MAX_TIME_REDUCTION = 40; // % massimo di riduzione tempo
export const MAX_CYCLES_PER_CLAIM = 400; // sicurezza (serve soprattutto con i timer di test)

// Eventi casuali durante una missione (in futuro decisi dal server)
export const MISSION_EVENTS = [
  { id: 'scrigno',   text: 'Scrigno dimenticato: oro raddoppiato!', gold: 2 },
  { id: 'imboscata', text: 'Imboscata sventata: +50% esperienza.', xp: 1.5 },
  { id: 'mercante',  text: 'Un mercante errante ti baratta materiali extra.', mat: 2 },
  { id: 'fango',     text: 'Qualcosa brilla nel fango: un tiro di loot extra!', roll: 1 },
];
export const EVENT_CHANCE = 0.15;
export const ITEM_DROP_CHANCE = 0.7;
