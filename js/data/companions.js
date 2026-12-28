// Compagni: alleati di altre sottoclassi che subentrano quando il tuo eroe cade e continuano lo scontro (mai insieme a lui sul campo).
// Il loro livello segue il tuo e il loro equipaggiamento è fisso: non c'è nulla da gestire.
export const COMP_SLOT_LEVELS = [30, 40];             // livello a cui si sbloccano il 1° e il 2° posto da compagno
export const COMP_CONTEXTS = ['boss', 'lunga', 'spedizione']; // dove intervengono (boss di zona, Incursioni, Spedizioni; poi dungeon e Torre)
export const COMP_LEVEL_OFFSET = 2;                   // livello del compagno = livello dell'eroe - 2
export const COMP_POWER = 0.5;                        // forza rispetto a un eroe con equipaggiamento epico
export const RECRUIT = { gold: 3000, matId: 'polvere', matName: 'Polvere di Sole Nero', matN: 30 };
export const COMPANIONS = {
  tempesta: { name: 'Voltara', look: 'aria_5', title: 'Guerriera del Fulmine' },
  falco: { name: 'Kestrel', look: 'aria_3', title: 'Esploratrice dei Cieli' },
  cantore: { name: 'Aelwyn', look: 'aria_4', title: 'Saggio delle Nuvole' },
  guardiano: { name: 'Brann', look: 'terra_m', title: 'Guardiano di Pietra' },
  minatore: { name: 'Isolde', look: 'terra_5', title: 'Minatrice di Rame' },
  druido: { name: 'Cervan', look: 'terra_4', title: 'Druido del Cervo' },
  maremoto: { name: 'Thalor', look: 'acqua_5', title: 'Signore dei Mari' },
  gelo: { name: 'Gelmar', look: 'acqua_3', title: 'Custode del Gelo' },
  sorgente: { name: 'Marisa', look: 'acqua_4', title: 'Somma Sacerdotessa' },
};
export const compSlots = (level) => COMP_SLOT_LEVELS.filter((l) => level >= l).length;
