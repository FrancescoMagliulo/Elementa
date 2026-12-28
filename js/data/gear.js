// Equipaggiamento unico per sottoclasse (arma, armatura, scudo) con 3 livelli di qualità che crescono con il livello dell'oggetto.
// Le immagini sono in assets/gear/<sottoclasse>_<slot>_t<tier>.webp. I pezzi condivisi (guanti, stivali, ecc.) restano in data/items.js.
import { SUBCLASSES, SUB_IDS } from './classes.js';
// 20 livelli di qualità (uno ogni 5 livelli dell'oggetto) raggruppati in 5 stadi illustrati.
export const TIER_COUNT = 20;
export const STAGE_STARTS = [1, 4, 8, 12, 16]; // primo livello di qualità di ogni stadio
export const STAGE_NAMES = ['Iniziato', 'Veterano', 'Eroico', 'Ancestrale', 'Divino'];
export const TIER_NAMES = STAGE_NAMES;
export const tierOfLevel = (ilvl) => Math.min(TIER_COUNT, Math.max(1, Math.ceil(ilvl / 5)));
export const artStage = (tier) => STAGE_STARTS.filter((t) => tier >= t).length;
export const UNIQUE_SLOTS = ['arma', 'armatura', 'scudo']; // 'elmo' diventerà unico con le sue illustrazioni (prossima ondata)
export const OPEN_LEVEL = 30;      // fino a questo livello cade solo equipaggiamento della propria sottoclasse
export const OTHER_SUB_CHANCE = 0.25; // dopo: quota di pezzi di altre sottoclassi (per l'Archivio e gli scambi di gilda)
export const hasShield = (subId) => !!(SUBCLASSES[subId] && SUBCLASSES[subId].shield);

// Tratti delle armi: mods = bonus alle statistiche; combat = effetti usati negli scontri
export const WEAPON_TRAITS = {
  arcane: { name: 'Arcano', text: '+30 valore Critico', mods: { flatCRT: 3 }, combat: {} },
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
  tempesta: { trait: 'arcane', arma: ['Verga del Tuono', 'Scettro del Fulmine', 'Scettro della Tempesta Eterna', 'Scettro del Ciclone Nero', 'Scettro del Dio del Tuono'], armatura: ['Giaccone del Viandante', 'Armatura del Fulmine', 'Corazza della Tempesta Eterna', 'Corazza del Ciclone Nero', 'Armatura del Dio del Tuono'] },
  falco: { trait: 'quick', arma: ['Pugnali Gemelli', 'Lame del Falco', 'Lame del Falco Reale', 'Lame del Falco d’Ombra', 'Lame dell’Alba Eterna'], armatura: ['Giubba Piumata', 'Armatura del Falco', 'Armatura Alata del Cielo', 'Armatura del Falco d’Ombra', 'Armatura dell’Alba Eterna'] },
  cantore: { trait: 'resonant', arma: ['Lira Intagliata', 'Lira d’Argento', 'Lira Alata del Vento', 'Lira dell’Eco Ancestrale', 'Lira delle Sfere Celesti'], armatura: ['Tunica del Menestrello', 'Cappotto del Cantore', 'Mantello Aureo del Vento', 'Mantello dell’Eco Ancestrale', 'Mantello delle Sfere Celesti'] },
  guardiano: { trait: 'heavy', shield: 'block', arma: ['Mazza di Ferro', 'Mazza delle Rune', 'Martello del Bastione', 'Martello del Monte Antico', 'Martello del Titano'], armatura: ['Corazza di Ferro', 'Corazza di Pietra Runica', 'Armatura del Titano di Pietra', 'Armatura del Monte Antico', 'Armatura del Titano'],
    scudo: ['Scudo di Pietra', 'Scudo Runico', 'Bastione di Pietra Eterna', 'Bastione del Monte Antico', 'Scudo del Titano'] },
  minatore: { trait: 'pierce', arma: ['Piccone da Guerra', 'Piccone di Rame e Ambra', 'Piccone dei Cristalli Dorati', 'Piccone della Vena Infinita', 'Piccone del Cuore del Mondo'], armatura: ['Gilet del Minatore', 'Corazza Ramata', 'Armatura dei Cristalli', 'Armatura della Vena Infinita', 'Armatura del Cuore del Mondo'] },
  druido: { trait: 'verdant', shield: 'bark', arma: ['Bastone di Quercia', 'Bastone dei Rovi Vivi', 'Bastone dell’Albero Antico', 'Bastone della Radice Madre', 'Bastone dell’Albero del Mondo'], armatura: ['Tunica di Corteccia', 'Armatura di Corteccia Viva', 'Armatura della Fioritura Eterna', 'Armatura della Radice Madre', 'Armatura dell’Albero del Mondo'],
    scudo: ['Scudo di Corteccia', 'Scudo dei Rovi Vivi', 'Scudo dell’Albero Antico', 'Scudo della Radice Madre', 'Scudo dell’Albero del Mondo'] },
  maremoto: { trait: 'tidal', arma: ['Tridente di Bronzo', 'Tridente di Corallo', 'Tridente dell’Onda Dorata', 'Tridente della Marea Nera', 'Tridente del Re degli Abissi'], armatura: ['Corpetto di Conchiglie', 'Armatura di Corallo e Perle', 'Armatura del Maremoto Dorato', 'Armatura della Marea Nera', 'Armatura del Re degli Abissi'] },
  gelo: { trait: 'frost', shield: 'frostward', arma: ['Spada Corta Pallida', 'Spada di Brina', 'Spada di Ghiaccio Eterno', 'Spada del Gelo Ancestrale', 'Spada del Re dell’Inverno'], armatura: ['Maglia Chiara', 'Piastre di Brina', 'Armatura di Cristallo di Ghiaccio', 'Armatura del Gelo Ancestrale', 'Armatura del Re dell’Inverno'],
    scudo: ['Scudo Pallido', 'Scudo di Cristallo', 'Scudo di Ghiaccio Eterno', 'Scudo del Gelo Ancestrale', 'Scudo del Re dell’Inverno'] },
  sorgente: { trait: 'spring', arma: ['Verga di Perla', 'Scettro della Marea', 'Scettro della Sorgente Eterna', 'Scettro della Perla Antica', 'Scettro dell’Oceano Eterno'], armatura: ['Veste Turchese', 'Veste Perlata', 'Veste della Sorgente Eterna', 'Veste della Perla Antica', 'Veste dell’Oceano Eterno'] },
};
export const gearName = (sub, slot, tier) => SUB_GEAR[sub][slot][artStage(tier) - 1];
export const gearImage = (sub, slot, tier) => `assets/gear/${sub}_${slot}_t${artStage(tier)}.webp`;
export const weaponTrait = (sub) => WEAPON_TRAITS[SUB_GEAR[sub].trait];
export const shieldTrait = (sub) => (SUB_GEAR[sub].shield ? SHIELD_TRAITS[SUB_GEAR[sub].shield] : null);
export const SHIELD_SUBS = SUB_IDS.filter((s) => hasShield(s));
// Famiglia di arma per l'animazione dei colpi base
export const WEAPON_KIND = { tempesta: 'bolt', falco: 'stab', cantore: 'song', guardiano: 'smash', minatore: 'smash', druido: 'nature', maremoto: 'stab', gelo: 'slash', sorgente: 'water' };
// Forma dell'eroe (evolve con il livello): 1 = Novizio, 2 = Campione (dal 34), 3 = Leggenda (dal 67)
export const HERO_FORMS = ['Novizio', 'Campione', 'Leggenda'];
export const HERO_FORM_LEVELS = [1, 34, 67];
export const heroTier = (state) => HERO_FORM_LEVELS.filter((l) => state.player.level >= l).length;
