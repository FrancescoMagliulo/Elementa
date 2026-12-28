// Aspetto dell'eroe. Per aggiungere un aspetto: metti le immagini in assets/characters/ (<id>.webp e <id>_face.webp)
// e aggiungi una riga a LOOKS. Le versioni a livelli (base/avanzata/epica) vanno in assets/characters/<id>_t2.webp e <id>_t3.webp
// e il loro id va aggiunto a TIER_ART.
import { ELEMENTS } from './elements.js';
export const LOOKS = [
  { id: 'aria_m', element: 'aria', label: 'Araldo della Tempesta', gender: 'Maschile' },
  { id: 'aria_f', element: 'aria', label: 'Mistica del Vento', gender: 'Femminile' },
  { id: 'aria_3', element: 'aria', label: 'Esploratrice dei Cieli', gender: 'Femminile' },
  { id: 'aria_4', element: 'aria', label: 'Saggio delle Nuvole', gender: 'Maschile' },
  { id: 'aria_5', element: 'aria', label: 'Guerriera del Fulmine', gender: 'Femminile' },
  { id: 'terra_m', element: 'terra', label: 'Guardiano di Pietra', gender: 'Maschile' },
  { id: 'terra_f', element: 'terra', label: 'Custode delle Radici', gender: 'Femminile' },
  { id: 'terra_3', element: 'terra', label: 'Veterano di Roccia', gender: 'Maschile' },
  { id: 'terra_4', element: 'terra', label: 'Druido del Cervo', gender: 'Maschile' },
  { id: 'terra_5', element: 'terra', label: 'Minatrice di Rame', gender: 'Femminile' },
  { id: 'acqua_m', element: 'acqua', label: 'Sacerdote delle Maree', gender: 'Maschile' },
  { id: 'acqua_f', element: 'acqua', label: 'Incantatrice degli Abissi', gender: 'Femminile' },
  { id: 'acqua_3', element: 'acqua', label: 'Custode del Gelo', gender: 'Maschile' },
  { id: 'acqua_4', element: 'acqua', label: 'Somma Sacerdotessa', gender: 'Femminile' },
  { id: 'acqua_5', element: 'acqua', label: 'Signore dei Mari', gender: 'Maschile' },
];
export const LOOK_MAP = Object.fromEntries(LOOKS.map((l) => [l.id, l]));
export const looksOf = (elementId) => LOOKS.filter((l) => l.element === elementId);
export const TIER_ART = new Set(); // look che hanno già le versioni illustrate t2/t3
export const lookArt = (id, tier = 1) => (tier > 1 && TIER_ART.has(id) ? `assets/characters/${id}_t${tier}.webp` : `assets/characters/${id}.webp`);
export const lookFace = (id) => `assets/characters/${id}_face.webp`;
export const AURAS = [
  { id: 'element', name: 'Elementale', color: null }, { id: 'oro', name: 'Oro antico', color: '#f0cf7e' },
  { id: 'cremisi', name: 'Cremisi', color: '#ff4d6a' }, { id: 'viola', name: 'Viola', color: '#b48cff' },
  { id: 'smeraldo', name: 'Smeraldo', color: '#4ade80' }, { id: 'azzurro', name: 'Azzurro', color: '#4aa3ff' },
  { id: 'brace', name: 'Brace', color: '#ff8a3d' },
];
export const AURA_MAP = Object.fromEntries(AURAS.map((a) => [a.id, a]));
export const TITLES = ['', 'il Silenzioso', 'Cacciatore di Ombre', 'il Senza Nome', 'Custode della Soglia',
  'Spezzacatene', 'il Pellegrino', 'Voce della Tempesta', 'Ultimo dei Giurati'];
export function auraColor(player) {
  const a = AURA_MAP[player.aura];
  return (a && a.color) || ELEMENTS[player.element].glow;
}
export function lookOf(player) { return LOOK_MAP[player.look] || LOOK_MAP[`${player.element}_m`] || LOOKS[0]; }
