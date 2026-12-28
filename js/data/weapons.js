// Armi (v0.12): ogni elemento ha una FAMIGLIA di 4 tipi di arma che tutte le sue sottoclassi possono usare; ogni sottoclasse ha un tipo "nativo" (il suo preferito:
// bonus di Maestria) e, in più, un'ARMA FIRMA unica che si ottiene solo da dungeon, Torre e boss a sfide alte.
//   Aria:  pugnali, arco, scettro, lira          Terra: martello, ascia, piccone, bastone          Acqua: tridente, lancia, spada, verga
import { SUBCLASSES, SUB_IDS } from './classes.js';
import { SUB_GEAR, WEAPON_TRAITS, artStage } from './gear.js';

// Tratti dei tipi nuovi (quelli degli altri tipi sono in data/gear.js)
Object.assign(WEAPON_TRAITS, {
  sharp: { name: 'Precisa', text: '+30 valore Critico, +10% danno critico', mods: { flatCRT: 3, flatCRD: 10 }, combat: {} },
  cleave: { name: 'Fendente', text: '+8% Attacco, i colpi base hanno il 25% di colpire anche un altro nemico', mods: { pctATK: 8 }, combat: { cleave: 0.25 } },
  reach: { name: 'Affondo', text: '+6% Velocità, il primo colpo base di ogni scontro è sempre critico', mods: { pctVEL: 6 }, combat: { opener: 1 } },
});
const stages = (sub) => SUB_GEAR[sub].arma;
// Nomi dei tipi nuovi, uno per stadio (11 stadi)
const NEW_NAMES = {
  arco: ['Arco Corto', 'Arco di Frassino', 'Arco del Vento', 'Arco dell’Ombra Ventosa', 'Arco dell’Alba Celeste', 'Arco delle Stelle Cadenti', 'Arco del Vento Vivo', 'Arco dell’Eclissi', 'Arco dell’Alba Originaria', 'Arco delle Ossa di Drago', 'Arco dell’Aurora Infinita'],
  ascia: ['Ascia da Guerra', 'Ascia di Ferro Nero', 'Ascia delle Rune di Pietra', 'Ascia del Monte Antico', 'Ascia del Titano', 'Ascia di Meteorite', 'Ascia della Montagna Viva', 'Ascia del Sole Nero', 'Ascia della Montagna Originaria', 'Ascia dell’Artiglio di Drago', 'Ascia dell’Opale Infinito'],
  lancia: ['Lancia di Bronzo', 'Lancia di Corallo', 'Lancia dell’Onda Dorata', 'Lancia della Marea Nera', 'Lancia del Re degli Abissi', 'Lancia della Marea Stellare', 'Lancia dell’Acqua Viva', 'Lancia della Marea Eclissata', 'Lancia dell’Oceano Originario', 'Lancia della Zanna di Drago', 'Lancia dell’Acqua Infinita'],
};
// kind = animazione dei colpi base; native = sottoclasse a cui appartiene il tipo (immagini e nomi); img = immagine degli stadi
export const WEAPON_TYPES = {
  scettro: { name: 'Scettro', element: 'aria', native: 'tempesta', kind: 'bolt', trait: 'arcane' },
  pugnali: { name: 'Pugnali', element: 'aria', native: 'falco', kind: 'dagger', trait: 'quick' },
  lira: { name: 'Lira', element: 'aria', native: 'cantore', kind: 'song', trait: 'resonant' },
  arco: { name: 'Arco', element: 'aria', native: null, kind: 'bow', trait: 'sharp' },
  martello: { name: 'Martello', element: 'terra', native: 'guardiano', kind: 'smash', trait: 'heavy' },
  piccone: { name: 'Piccone', element: 'terra', native: 'minatore', kind: 'pick', trait: 'pierce' },
  bastone: { name: 'Bastone', element: 'terra', native: 'druido', kind: 'nature', trait: 'verdant' },
  ascia: { name: 'Ascia', element: 'terra', native: null, kind: 'axe', trait: 'cleave' },
  tridente: { name: 'Tridente', element: 'acqua', native: 'maremoto', kind: 'trident', trait: 'tidal' },
  spada: { name: 'Spada', element: 'acqua', native: 'gelo', kind: 'slash', trait: 'frost' },
  verga: { name: 'Verga di Perla', element: 'acqua', native: 'sorgente', kind: 'water', trait: 'spring' },
  lancia: { name: 'Lancia', element: 'acqua', native: null, kind: 'spear', trait: 'reach' },
};
export const WEAPON_TYPE_IDS = Object.keys(WEAPON_TYPES);
// Tipo nativo di ogni sottoclasse
export const NATIVE_TYPE = Object.fromEntries(Object.entries(WEAPON_TYPES).filter(([, t]) => t.native).map(([id, t]) => [t.native, id]));
export const familyOf = (element) => WEAPON_TYPE_IDS.filter((id) => WEAPON_TYPES[id].element === element);
export const MASTERY = { pctATK: 6 };   // bonus di Maestria quando usi il tipo nativo della tua sottoclasse

// ---- Armi firma: una per sottoclasse, effetto unico, solo per quella sottoclasse (e per il compagno della stessa sottoclasse) ----
export const SIGNATURES = {
  tempesta: { name: 'Occhio del Ciclone', kind: 'bolt', trait: { name: 'Occhio del Ciclone', text: '+60 valore Critico, +8% Attacco; i colpi base hanno il 30% di colpire un altro nemico', mods: { flatCRT: 6, pctATK: 8 }, combat: { cleave: 0.3 } } },
  falco: { name: 'Zanna dell’Alba', kind: 'dagger', trait: { name: 'Zanna dell’Alba', text: '+14% Velocità, +40 valore Critico; 35% di colpire due volte', mods: { pctVEL: 14, flatCRT: 4 }, combat: { quick: 0.35 } } },
  cantore: { name: 'Lira del Primo Suono', kind: 'song', trait: { name: 'Primo Suono', text: '+8% Velocità; i potenziamenti durano 2 turni in più, i colpi base ti curano dell’1% della Vita', mods: { pctVEL: 8 }, combat: { hasteBonus: 2, leech: 0.01 } } },
  guardiano: { name: 'Il Frantumatore', kind: 'smash', trait: { name: 'Frantumatore', text: '+16% Attacco, -10% Velocità; 25% di stordire con i colpi base', mods: { pctATK: 16, pctVEL: -10 }, combat: { stun: 0.25 } } },
  minatore: { name: 'Cuore di Filone', kind: 'pick', trait: { name: 'Cuore di Filone', text: '+12% Attacco, +12% oro; i colpi base ignorano il 35% della Difesa', mods: { pctATK: 12, goldPct: 12 }, combat: { pierce: 0.35 } } },
  druido: { name: 'Radice Madre', kind: 'nature', trait: { name: 'Radice Madre', text: '+15% cure ricevute; ogni colpo base ti cura del 3% della Vita', mods: { healPct: 15 }, combat: { leech: 0.03 } } },
  maremoto: { name: 'Furia dell’Abisso', kind: 'trident', trait: { name: 'Furia dell’Abisso', text: '+22% al danno ad area, +6% Attacco; 25% di colpire un altro nemico', mods: { aoePct: 22, pctATK: 6 }, combat: { cleave: 0.25 } } },
  gelo: { name: 'Lama dell’Inverno Eterno', kind: 'slash', trait: { name: 'Inverno Eterno', text: '+25% probabilità di rallentare, +8% Attacco; i colpi base ignorano il 10% della Difesa', mods: { slowChance: 25, pctATK: 8 }, combat: { pierce: 0.1 } } },
  sorgente: { name: 'Perla Madre', kind: 'water', trait: { name: 'Perla Madre', text: '+25% cure ricevute, +8% Vita; ogni colpo base ti cura del 2,5% della Vita', mods: { healPct: 25, pctVIT: 8 }, combat: { leech: 0.025 } } },
};
export const sigId = (sub) => `sig_${sub}`;
export const isSig = (wt) => typeof wt === 'string' && wt.startsWith('sig_');
export const sigSub = (wt) => wt.slice(4);

// ---- Informazioni su un tipo (anche firma) ----
export function weaponInfo(wt) {
  if (isSig(wt)) { const s = sigSub(wt); const g = SIGNATURES[s]; return { id: wt, name: g.name, element: SUBCLASSES[s].element, native: s, kind: g.kind, trait: g.trait, sig: true }; }
  const t = WEAPON_TYPES[wt]; return { id: wt, name: t.name, element: t.element, native: t.native, kind: t.kind, trait: WEAPON_TRAITS[t.trait], sig: false };
}
// Chi può usarla: tutte le sottoclassi dell'elemento (le armi firma: solo la propria sottoclasse)
export function weaponUsable(wt, sub) {
  if (!wt || !SUBCLASSES[sub]) return false;
  if (isSig(wt)) return sigSub(wt) === sub;
  return WEAPON_TYPES[wt] && WEAPON_TYPES[wt].element === SUBCLASSES[sub].element;
}
// Tratto effettivo per una sottoclasse che impugna l'arma: tratto del tipo + Maestria se è il suo tipo nativo (la firma è già tutta sua)
export function weaponTraitFor(wt, sub) {
  const info = weaponInfo(wt); const mods = { ...info.trait.mods };
  if (!info.sig && NATIVE_TYPE[sub] === wt) for (const [k, v] of Object.entries(MASTERY)) mods[k] = (mods[k] || 0) + v;
  return { name: info.trait.name, text: info.trait.text, mods, combat: info.trait.combat || {}, mastery: !info.sig && NATIVE_TYPE[sub] === wt, sig: info.sig, kind: info.kind };
}
// Arma di un oggetto: restituisce il tratto effettivo per quella sottoclasse (oppure null se non è utilizzabile)
export const itemWeaponTrait = (item, sub) => (item && item.slot === 'arma' && item.wt && weaponUsable(item.wt, sub) ? weaponTraitFor(item.wt, sub) : null);
// Nome e immagine per stadio
export function weaponName(wt, tier) {
  const st = artStage(tier || 1) - 1;
  if (isSig(wt)) return SIGNATURES[sigSub(wt)].name;
  const t = WEAPON_TYPES[wt]; return t.native ? stages(t.native)[st] : NEW_NAMES[wt][st];
}
const aspectOf = (stage) => (stage <= 3 ? 1 : stage <= 7 ? 2 : 3);
export function weaponImage(wt, tier) {
  if (isSig(wt)) return `assets/gear/sig_${sigSub(wt)}.webp`;
  const st = artStage(tier || 1); const t = WEAPON_TYPES[wt];
  return t.native ? `assets/gear/${t.native}_arma_t${st}.webp` : `assets/gear/${wt}_${aspectOf(st)}.webp`;
}
// Tipo da scegliere in un drop per una sottoclasse: il suo tipo nativo il 40% delle volte, altrimenti uno degli altri della famiglia
export function pickWeaponType(sub, rnd, pick) {
  const fam = familyOf(SUBCLASSES[sub].element); const own = NATIVE_TYPE[sub];
  if (rnd() < 0.4) return own; return pick(fam.filter((id) => id !== own));
}
export const TYPE_LIST_BY_ELEMENT = Object.fromEntries(['aria', 'terra', 'acqua'].map((e) => [e, familyOf(e)]));
export const subOfElement = (el) => SUB_IDS.find((s) => SUBCLASSES[s].element === el);
// Chiave dell'Archivio per un'arma: i tipi nativi mantengono la chiave per sottoclasse (compatibile con i vecchi salvataggi)
export const weaponKeyId = (wt) => (isSig(wt) ? wt : WEAPON_TYPES[wt].native || wt);
