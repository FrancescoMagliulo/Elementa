// Compagni (v0.7): si scelgono al massimo 2 e la scelta è DEFINITIVA. Hanno un loro equipaggiamento (che tu gestisci dalla schermata Eroe,
// scorrendo a destra e a sinistra) e subentrano quando il tuo eroe cade, uno alla volta (mai insieme a lui sul campo).
export const COMP_SLOT_LEVELS = [30, 40];             // livello a cui si sblocca il 1° e il 2° posto da compagno
export const COMP_MAX = 2;
export const COMP_CONTEXTS = ['boss', 'lunga', 'spedizione', 'caccia', 'assedio', 'dungeon', 'torre']; // dove intervengono
export const COMP_LEVEL_OFFSET = 2;                   // livello del compagno = livello dell'eroe - 2
export const COMP_POWER = 0.6;                        // forza rispetto a un eroe con lo stesso equipaggiamento
export const COMP_POINTS_PER_LEVEL = 2.4;             // punti statistica distribuiti da soli seguendo la build della sottoclasse
export const RECRUIT = { gold: 3000, matId: 'polvere', matName: 'Polvere di Sole Nero', matN: 30 };
export const COMPANIONS = {
  tempesta: { name: 'Voltara', look: 'comp_tempesta', title: 'Guerriera del Fulmine' },
  falco: { name: 'Kestrel', look: 'comp_falco', title: 'Esploratrice dei Cieli' },
  cantore: { name: 'Aelwyn', look: 'comp_cantore', title: 'Saggio delle Nuvole' },
  guardiano: { name: 'Brann', look: 'comp_guardiano', title: 'Guardiano di Pietra' },
  minatore: { name: 'Isolde', look: 'comp_minatore', title: 'Minatrice di Rame' },
  druido: { name: 'Cervan', look: 'comp_druido', title: 'Druido del Cervo' },
  maremoto: { name: 'Thalor', look: 'comp_maremoto', title: 'Signore dei Mari' },
  gelo: { name: 'Gelmar', look: 'comp_gelo', title: 'Custode del Gelo' },
  sorgente: { name: 'Marisa', look: 'comp_sorgente', title: 'Somma Sacerdotessa' },
};
export const compSlots = (level) => COMP_SLOT_LEVELS.filter((l) => level >= l).length;
