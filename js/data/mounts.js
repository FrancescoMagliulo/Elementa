// Cavalcature: sempre con l'eroe. Un uovo al livello 20 che si schiude con un timer, poi si evolve due volte.
export const EGG_LEVEL = 20;
export const HATCH_MIN = 60;
export const MOUNTS = {
  aria: { name: 'Grifone', stages: ['Cucciolo di Grifone', 'Grifone del Vento', 'Grifone della Tempesta'],
    bonus: [{ timeRed: 3, pctVEL: 2 }, { timeRed: 6, pctVEL: 4 }, { timeRed: 10, pctVEL: 6 }],
    text: ['Missioni -3% tempo, +2% Velocità', 'Missioni -6% tempo, +4% Velocità', 'Missioni -10% tempo, +6% Velocità'] },
  terra: { name: 'Cinghiale', stages: ['Cucciolo di Roccia', 'Cinghiale di Pietra', 'Cinghiale Titano'],
    bonus: [{ extraRollChance: 5, pctDEF: 2 }, { extraRollChance: 10, pctDEF: 4 }, { extraRollChance: 15, pctDEF: 6 }],
    text: ['5% di un tiro di loot extra, +2% Difesa', '10% di un tiro di loot extra, +4% Difesa', '15% di un tiro di loot extra, +6% Difesa'] },
  acqua: { name: 'Ippocampo', stages: ['Cucciolo di Ippocampo', 'Ippocampo di Corallo', 'Ippocampo Abissale'],
    bonus: [{ offlineCapBonusH: 1, flatSCH: 1 }, { offlineCapBonusH: 2, flatSCH: 2 }, { offlineCapBonusH: 4, flatSCH: 3 }],
    text: ['+1 ora di progressi offline, +1% Schivata', '+2 ore di progressi offline, +2% Schivata', '+4 ore di progressi offline, +3% Schivata'] },
};
// Costo per passare allo stadio indicato (2 = adulto, 3 = leggendario)
export const EVOLVE = {
  2: { lv: 30, gold: 4000, matId: 'polvere', matName: 'Polvere di Sole Nero', matN: 40 },
  3: { lv: 40, gold: 15000, matId: 'cristalli', matName: 'Cristalli di Tempesta', matN: 80 },
};
export const NEW_EGG = { gold: 10000, matId: 'perle', matName: 'Perle dell’Abisso', matN: 40 }; // un'uovo di un altro elemento, quando ne hai una al massimo
