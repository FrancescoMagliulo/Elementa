// Super dungeon (10 portali, uno ogni 10 livelli) e Torre infinita.
// Un portale si apre al livello richiesto E dopo aver sconfitto il dungeon precedente.
export const PORTALS = [
  { id: 1, name: 'Portale dei Roghi', minLv: 10, zone: 1, desc: 'Una porta di legno bruciato che sussurra nelle fiamme.' },
  { id: 2, name: 'Portale della Palude', minLv: 20, zone: 2, desc: 'Radici e luci spettrali: la palude ti aspetta oltre la soglia.' },
  { id: 3, name: 'Portale della Cripta Nera', minLv: 30, zone: 3, desc: 'Un sigillo del Sole Nero custodisce una cripta senza tempo.' },
  { id: 4, name: 'Portale della Tempesta', minLv: 40, zone: 4, desc: 'Pietra e fulmini: la tempesta è intrappolata qui dentro.' },
  { id: 5, name: 'Portale degli Abissi', minLv: 50, zone: 5, desc: 'Corallo, perle e acque profonde che non hanno fondo.' },
  { id: 6, name: 'Portale delle Ossa', minLv: 60, zone: 6, desc: 'Arenaria antica e ossa: il faraone dorme oltre la luce ambrata.' },
  { id: 7, name: 'Portale dei Cristalli', minLv: 70, zone: 7, desc: 'Un varco di cristallo che spezza la luce in mille colori.' },
  { id: 8, name: 'Portale della Fucina', minLv: 80, zone: 8, desc: 'Ferro nero e metallo fuso: la fucina non si è mai spenta.' },
  { id: 9, name: 'Portale dei Cieli Caduti', minLv: 90, zone: 9, desc: 'Ali nere e un’aureola spezzata proteggono l’ultima soglia.' },
  { id: 10, name: 'Portale dell’Eclissi', minLv: 100, zone: 10, desc: 'Oltre l’eclissi: il dungeon definitivo.' },
];
export const PORTAL_MAP = Object.fromEntries(PORTALS.map((p) => [p.id, p]));
export const portalFloors = (id) => 5 + id;                 // da 6 a 15 piani (l'ultimo è il boss)
export const portalImage = (id) => `assets/dungeon/portal_${id}.webp`;
export const TOWER_IMAGE = 'assets/dungeon/tower.webp';
export const DUNGEON = {
  keysMax: 3, keyHours: 3,                                  // chiavi: se ne ricarica una ogni 3 ore (fino a 3)
  powerBase: 0.66, powerPerFloor: 0.035, eliteMul: 1.15, bossChallenge: (id) => [2, 2, 3, 3, 2, 3, 5, 3, 4, 3][id - 1], bossMul: 0.72,
  levelRange: 10, healPct: 0.35, reviveHp: 0.3, savedHp: 0.25,
  doorWeights: { fight: 40, elite: 25, heal: 20, treasure: 15 },
  eliteBonus: 1.6, treasureGold: 0.25, floorXp: 0.04, floorGold: 0.03,
  firstXp: 0.9, repeatXp: 0.35, firstGold: 0.8, repeatGold: 0.3, repeatMythic: 0.12,
  retreatPct: 0.5, defeatPct: 0.25,
};
export const TOWER = {
  triesMax: 10, tryMinutes: 10, lvBase: 10, lvPerFloor: 0.9, lvMax: 150,
  powerBase: 0.9, powerPerFloor: 0.025, bossEvery: 10, mythicEvery: 50, bossMul: 1.15, bossChallengeBase: 2,
  floorXp: 0.025, floorGold: 0.02,
};
