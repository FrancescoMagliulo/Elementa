// Equipaggiamento unico per sottoclasse (arma, armatura, scudo) con 3 livelli di qualità che crescono con il livello dell'oggetto.
// Le immagini sono in assets/gear/<sottoclasse>_<slot>_t<tier>.webp. I pezzi condivisi (guanti, stivali, ecc.) restano in data/items.js.
import { SUBCLASSES, SUB_IDS } from './classes.js';
export const TIER_NAMES = ['Iniziato', 'Veterano', 'Leggendario'];
export const tierOfLevel = (ilvl) => (ilvl >= 40 ? 3 : ilvl >= 20 ? 2 : 1);
export const UNIQUE_SLOTS = ['arma', 'armatura', 'scudo']; // 'elmo' diventerà unico con le sue illustrazioni (prossima ondata)
export const OPEN_LEVEL = 30;      // fino a questo livello cade solo equipaggiamento della propria sottoclasse
export const OTHER_SUB_CHANCE = 0.25; // dopo: quota di pezzi di altre sottoclassi (per l'Archivio e gli scambi di gilda)
export const hasShield = (subId) => !!(SUBCLASSES[subId] && SUBCLASSES[subId].shield);

// Tratti delle armi: mods = bonus alle statistiche; combat = effetti usati negli scontri
export const WEAPON_TRAITS = {
  arcane: { name: 'Arcano', text: '+3% Critico', mods: { flatCRT: 3 }, combat: {} },
  quick: { name: 'Rapida', text: '+10% Velocità, 20% di colpire due volte', mods: { pctVEL: 10 }, combat: { quick: 0.2 } },
  resonant: { name: 'Risonante', text: '+4% Velocità, i potenziamenti di velocità durano 1 turno in più', mods: { pctVEL: 4 }, combat: { hasteBonus: 1 } },
  heavy: { name: 'Pesante', text: '+10% Attacco, -8% Velocità, 12% di stordire con i colpi base', mods: { pctATK: 10, pctVEL: -8 }, combat: { stun: 0.12 } },
  pierce: { name: 'Perforante', text: '+6% Attacco, -5% Velocità, ignora il 15% della Difesa con i colpi base', mods: { pctATK: 6, pctVEL: -5 }, combat: { pierce: 0.15 } },
  verdant: { name: 'Rigogliosa', text: 'Ogni colpo base ti cura dell’1,5% della Vita massima', mods: {}, combat: { leech: 0.015 } },
  tidal: { name: 'Marea', text: '+10% al danno ad area', mods: { aoePct: 10 }, combat: {} },
  frost: { name: 'Gelida', text: '+10% probabilità di rallentare', mods: { slowChance: 10 }, combat: {} },
  spring: { name: 'Sorgiva', text: '+12% alle cure ricevute', mods: { healPct: 12 }, combat: {} },
};
export const SHIELD_TRAITS = {
  block: { name: 'Blocco', text: '12% di dimezzare il danno di un colpo', mods: {}, combat: { block: 0.12 } },
  bark: { name: 'Corteccia', text: '+8% cure ricevute, ti curi dell’1% quando vieni colpito', mods: { healPct: 8 }, combat: { thorn: 0.01 } },
  frostward: { name: 'Brina', text: '15% di rallentare chi ti colpisce', mods: { slowChance: 5 }, combat: { chill: 0.15 } },
};

export const SUB_GEAR = {
  tempesta: { trait: 'arcane', arma: ['Verga del Tuono', 'Scettro del Fulmine', 'Scettro della Tempesta Eterna'], armatura: ['Giaccone del Viandante', 'Armatura del Fulmine', 'Corazza della Tempesta Eterna'] },
  falco: { trait: 'quick', arma: ['Pugnali Gemelli', 'Lame del Falco', 'Lame del Falco Reale'], armatura: ['Giubba Piumata', 'Armatura del Falco', 'Armatura Alata del Cielo'] },
  cantore: { trait: 'resonant', arma: ['Lira Intagliata', 'Lira d’Argento', 'Lira Alata del Vento'], armatura: ['Tunica del Menestrello', 'Cappotto del Cantore', 'Mantello Aureo del Vento'] },
  guardiano: { trait: 'heavy', shield: 'block', arma: ['Mazza di Ferro', 'Mazza delle Rune', 'Martello del Bastione'], armatura: ['Corazza di Ferro', 'Corazza di Pietra Runica', 'Armatura del Titano di Pietra'],
    scudo: ['Scudo di Pietra', 'Scudo Runico', 'Bastione di Pietra Eterna'] },
  minatore: { trait: 'pierce', arma: ['Piccone da Guerra', 'Piccone di Rame e Ambra', 'Piccone dei Cristalli Dorati'], armatura: ['Gilet del Minatore', 'Corazza Ramata', 'Armatura dei Cristalli'] },
  druido: { trait: 'verdant', shield: 'bark', arma: ['Bastone di Quercia', 'Bastone dei Rovi Vivi', 'Bastone dell’Albero Antico'], armatura: ['Tunica di Corteccia', 'Armatura di Corteccia Viva', 'Armatura della Fioritura Eterna'],
    scudo: ['Scudo di Corteccia', 'Scudo dei Rovi Vivi', 'Scudo dell’Albero Antico'] },
  maremoto: { trait: 'tidal', arma: ['Tridente di Bronzo', 'Tridente di Corallo', 'Tridente dell’Onda Dorata'], armatura: ['Corpetto di Conchiglie', 'Armatura di Corallo e Perle', 'Armatura del Maremoto Dorato'] },
  gelo: { trait: 'frost', shield: 'frostward', arma: ['Spada Corta Pallida', 'Spada di Brina', 'Spada di Ghiaccio Eterno'], armatura: ['Maglia Chiara', 'Piastre di Brina', 'Armatura di Cristallo di Ghiaccio'],
    scudo: ['Scudo Pallido', 'Scudo di Cristallo', 'Scudo di Ghiaccio Eterno'] },
  sorgente: { trait: 'spring', arma: ['Verga di Perla', 'Scettro della Marea', 'Scettro della Sorgente Eterna'], armatura: ['Veste Turchese', 'Veste Perlata', 'Veste della Sorgente Eterna'] },
};
export const gearName = (sub, slot, tier) => SUB_GEAR[sub][slot][tier - 1];
export const gearImage = (sub, slot, tier) => `assets/gear/${sub}_${slot}_t${tier}.webp`;
export const weaponTrait = (sub) => WEAPON_TRAITS[SUB_GEAR[sub].trait];
export const shieldTrait = (sub) => (SUB_GEAR[sub].shield ? SHIELD_TRAITS[SUB_GEAR[sub].shield] : null);
export const SHIELD_SUBS = SUB_IDS.filter((s) => hasShield(s));
// Famiglia di arma per l'animazione dei colpi base
export const WEAPON_KIND = { tempesta: 'bolt', falco: 'stab', cantore: 'song', guardiano: 'smash', minatore: 'smash', druido: 'nature', maremoto: 'stab', gelo: 'slash', sorgente: 'water' };
// Livello di qualità del set indossato (per l'aspetto dell'eroe): quello dell'armatura, altrimenti in base al livello
export const heroTier = (state) => (state.equipped.armatura && state.equipped.armatura.tier) || tierOfLevel(state.player.level);
