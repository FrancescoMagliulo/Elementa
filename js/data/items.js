// Dati dell'equipaggiamento: slot, rarità, affissi, nomi.
// Arma, armatura e scudo sono unici per sottoclasse (vedi data/gear.js). I nomi qui sotto servono ai pezzi condivisi
// e agli oggetti dei vecchi salvataggi; l'ordine corrisponde alle immagini assets/items/<slot>_<numero>.webp
export const STAT_LABEL = { VIT: 'Vita', ATK: 'Attacco', DEF: 'Difesa', VEL: 'Velocità', CRT: 'Critico', CRD: 'Danno critico', SCH: 'Schivata', FOR: 'Fortuna' };
export const STAT_ORDER = ['VIT', 'ATK', 'DEF', 'VEL', 'CRT', 'CRD', 'SCH', 'FOR'];
export const PCT_STAT_KEYS = ['CRT', 'CRD', 'SCH', 'FOR'];
export const INVENTORY_CAP = 40;
export const SLOTS = [
  { id: 'arma', name: 'Arma', weight: 1, base: { ATK: 8, CRT: 1.5, CRD: 4 }, names: ['Spada', 'Ascia', 'Falcione', 'Martello da Guerra', 'Bastone', 'Pugnale', 'Lancia', 'Arco'] },
  { id: 'elmo', name: 'Elmo', weight: 1, base: { VIT: 20, DEF: 3 }, names: ['Elmo', 'Cappuccio', 'Corona', 'Celata', 'Maschera'] },
  { id: 'armatura', name: 'Armatura', weight: 1, base: { VIT: 30, DEF: 4 }, names: ['Armatura', 'Corazza', 'Veste', 'Cotta', 'Manto'] },
  { id: 'guanti', name: 'Guanti', weight: 1, base: { ATK: 4, CRT: 1.5, VEL: 2 }, names: ['Guanti', 'Manopole', 'Bracciali', 'Guanti d’Arme'] },
  { id: 'stivali', name: 'Stivali', weight: 1, base: { VEL: 3, SCH: 1.5, VIT: 10 }, names: ['Stivali', 'Schinieri', 'Calzari', 'Sandali'] },
  { id: 'amuleto', name: 'Amuleto', weight: 1, base: { FOR: 3, CRD: 4, VIT: 10 }, names: ['Amuleto', 'Talismano', 'Ciondolo', 'Medaglione'] },
  { id: 'anello', name: 'Anello', weight: 1, base: { ATK: 4, CRT: 1.5, FOR: 2 }, names: ['Anello', 'Sigillo', 'Fascia', 'Anello-Runa'] },
  { id: 'reliquia', name: 'Reliquia', weight: 0.5, base: { VIT: 15, ATK: 3 }, names: ['Reliquia', 'Idolo', 'Sfera', 'Frammento', 'Totem', 'Calice'] },
  { id: 'scudo', name: 'Scudo', weight: 0.8, base: { VIT: 14, DEF: 6 }, names: ['Scudo'], shieldOnly: true },
];
export const SLOT_MAP = Object.fromEntries(SLOTS.map((s) => [s.id, s]));
// Gli slot che un eroe può avere (lo scudo solo per le sottoclassi che lo usano)
export const slotsFor = (hasShieldFlag) => SLOTS.filter((s) => !s.shieldOnly || hasShieldFlag);
// lv = bonus di LIVELLO che la rarità dà alle statistiche base (non le moltiplica più): una Comune di livello 80 batte una Leggendaria di livello 50.
// mult resta solo per il valore di vendita e i costi di forgia. La rarità dà soprattutto affissi ed effetti unici.
export const RARITIES = [
  { id: 'comune', name: 'Comune', color: '#9aa0a6', mult: 1.0, lv: 0, affixes: 0, weight: 60, unique: false },
  { id: 'non_comune', name: 'Non comune', color: '#4ade80', mult: 1.15, lv: 2, affixes: 1, weight: 25, unique: false },
  { id: 'raro', name: 'Raro', color: '#4aa3ff', mult: 1.35, lv: 5, affixes: 2, weight: 10, unique: false },
  { id: 'epico', name: 'Epico', color: '#b45cff', mult: 1.6, lv: 8, affixes: 3, weight: 4, unique: false },
  { id: 'leggendario', name: 'Leggendario', color: '#ffb020', mult: 2.0, lv: 12, affixes: 4, weight: 0.9, unique: true },
  { id: 'mitico', name: 'Mitico', color: '#ff3b4d', mult: 2.5, lv: 20, affixes: 4, weight: 0, unique: true, uniques: 2 }, // solo dungeon e Torre
  { id: 'ascesi', name: 'Ascesi', color: '#fff2c4', mult: 3.2, lv: 30, affixes: 4, weight: 0, unique: true, uniques: 3 }, // solo dopo la prima Rinascita: dungeon, Torre e boss a sfide alte
];
RARITIES.forEach((r, i) => { r.index = i; });
export const RARITY_MAP = Object.fromEntries(RARITIES.map((r) => [r.id, r]));
export const AFFIX_DEFS = {
  pctATK: { lo: 3, hi: 8, text: (v) => `+${v}% Attacco` }, pctVIT: { lo: 3, hi: 8, text: (v) => `+${v}% Vita` },
  pctDEF: { lo: 3, hi: 8, text: (v) => `+${v}% Difesa` }, pctVEL: { lo: 2, hi: 5, text: (v) => `+${v}% Velocità` },
  flatCRT: { lo: 1, hi: 3, text: (v) => `+${Math.round(parseFloat(String(v).replace(',', '.')) * 10)} valore Critico` }, flatCRD: { lo: 4, hi: 10, text: (v) => `+${v}% Danno critico` },
  flatSCH: { lo: 1, hi: 3, text: (v) => `+${Math.round(parseFloat(String(v).replace(',', '.')) * 10)} valore Schivata` }, flatFOR: { lo: 2, hi: 6, text: (v) => `+${v} Fortuna` },
  timeRed: { lo: 1, hi: 3, text: (v) => `-${v}% tempo missioni` }, goldPct: { lo: 3, hi: 10, text: (v) => `+${v}% oro` },
  xpPct: { lo: 3, hi: 10, text: (v) => `+${v}% esperienza` }, matPct: { lo: 3, hi: 10, text: (v) => `+${v}% materiali` },
  elemDmg: { lo: 3, hi: 8, text: (v, el) => `+${v}% danno ${el}` },
};
export const UNIQUE_EFFECTS = [
  { key: 'extraRollChance', value: 15, name: 'Sguardo del Veggente', text: '15% di probabilità di un tiro di loot extra' },
  { key: 'pctVIT', value: 12, name: 'Cuore Antico', text: '+12% Vita' }, { key: 'pctATK', value: 15, name: 'Lama Spettrale', text: '+15% Attacco' },
  { key: 'timeRed', value: 6, name: 'Orologio del Mondo', text: '-6% tempo missioni' },
  { key: 'goldPct', value: 20, name: 'Mano d’Oro', text: '+20% oro' }, { key: 'xpPct', value: 15, name: 'Sapienza Eterna', text: '+15% esperienza' },
];
export const EPITHETS = ['dei Dimenticati', 'del Crepuscolo', 'della Cenere', 'del Sole Nero', 'della Tempesta', 'dell’Abisso', 'del Custode',
  'della Vedova', 'dell’Eclissi', 'del Corvo', 'della Nebbia', 'dei Caduti', 'del Lupo Grigio', 'della Brace', 'della Marea', 'del Silenzio'];
export const EPITHETS_EPIC = ['del Re Spezzato', 'dell’Ultimo Giuramento', 'della Notte Eterna', 'del Drago Cieco',
  'dell’Eclissi Rossa', 'del Sovrano Sommerso', 'dei Mille Sussurri', 'della Fine dei Tempi'];
// Indice del nome di un oggetto nella lista dei nomi dello slot (serve per le immagini e per l'Archivio)
export function itemNameIndex(item) {
  const slot = SLOT_MAP[item.slot]; if (!slot) return -1;
  let idx = -1; let best = 0;
  slot.names.forEach((n, i) => { if (item.name.startsWith(n) && n.length > best) { idx = i; best = n.length; } });
  if (idx < 0 && item.slot === 'arma' && item.name.startsWith('Lama')) idx = 0; // vecchio nome (salvataggi v0.1)
  return idx;
}

// Livello "di potenza" di un oggetto: livello + bonus di rarità
// Un oggetto Ascesi cresce con le Rinascite compiute quando è stato trovato (item.asc): +2 livelli per ogni Rinascita oltre la prima
export const ascBonus = (item) => (item.rarity === 'ascesi' ? 2 * Math.max(0, (item.asc || 1) - 1) : 0);
export const effLevel = (item) => item.ilvl + RARITY_MAP[item.rarity].lv + ascBonus(item);
export const isTopRarity = (item) => item.rarity === 'mitico' || item.rarity === 'ascesi';
export const statGrowth = (isPct, eff) => (isPct ? 1 + 0.04 * (eff - 1) : 1 + 0.12 * (eff - 1));

// Livello massimo degli oggetti (v0.11): oltre il 100 si arriva con i livelli di sfida alti, la Torre e le Rinascite (stadi 10 e 11)
export const ILVL_CAP = 150;
