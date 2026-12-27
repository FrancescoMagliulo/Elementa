// Nemici delle zone, difficoltà degli scontri e parametri di bilanciamento.
// Le immagini sono in assets/enemies/z<zona>_<chiave>.webp (chiave 1, 2, 3 = nemici comuni, b = boss).
export const ENEMY_ROLES = {
  brute: { hp: 1.25, atk: 0.95, def: 1.15, vel: 0.85, sch: 0 },   // lento e robusto
  hunter: { hp: 0.8, atk: 1.1, def: 0.8, vel: 1.2, sch: 4 },      // veloce e fragile
  std: { hp: 1, atk: 1, def: 1, vel: 1, sch: 2 },
  boss: { hp: 4.5, atk: 1.2, def: 1.3, vel: 0.95, sch: 3 },
};
export const ZONE_ENEMIES = {
  1: { mobs: [{ key: '1', name: 'Spettro di Cenere', element: 'aria', role: 'hunter' },
              { key: '2', name: 'Lupo Carbonizzato', element: 'terra', role: 'hunter' },
              { key: '3', name: 'Guardia Spezzata', element: 'terra', role: 'brute' }],
       boss: { key: 'b', name: 'Il Custode Spezzato', element: 'terra', role: 'boss', heavy: 'Schianto di Brace' } },
  2: { mobs: [{ key: '1', name: 'Fuoco Fatuo', element: 'aria', role: 'hunter' },
              { key: '2', name: 'Strisciante del Fango', element: 'acqua', role: 'brute' },
              { key: '3', name: 'Cacciatore delle Nebbie', element: 'terra', role: 'std' }],
       boss: { key: 'b', name: 'La Madre delle Nebbie', element: 'acqua', role: 'boss', heavy: 'Abbraccio di Nebbia' } },
  3: { mobs: [{ key: '1', name: 'Scheletro Cultista', element: 'terra', role: 'std' },
              { key: '2', name: 'Sacerdote Oscuro', element: 'acqua', role: 'hunter' },
              { key: '3', name: 'Guardiano di Ossa', element: 'terra', role: 'brute' }],
       boss: { key: 'b', name: 'Il Sommo Sacerdote', element: 'aria', role: 'boss', heavy: 'Eclissi Nera' } },
  4: { mobs: [{ key: '1', name: 'Arpia del Tuono', element: 'aria', role: 'hunter' },
              { key: '2', name: 'Elementale di Fulmine', element: 'aria', role: 'std' },
              { key: '3', name: 'Gigante di Roccia', element: 'terra', role: 'brute' }],
       boss: { key: 'b', name: 'Il Titano del Tuono', element: 'aria', role: 'boss', heavy: 'Pugno del Fulmine' } },
  5: { mobs: [{ key: '1', name: 'Anguilla Abissale', element: 'acqua', role: 'hunter' },
              { key: '2', name: 'Granchio Corazzato', element: 'terra', role: 'brute' },
              { key: '3', name: 'Sentinella Annegata', element: 'acqua', role: 'std' }],
       boss: { key: 'b', name: 'Il Sovrano Sommerso', element: 'acqua', role: 'boss', heavy: 'Maremoto del Re' } },
};
export const enemyImage = (zoneId, key) => `assets/enemies/z${zoneId}_${key}.webp`;

// Quanti nemici affronti in ogni tipo di missione. lvOff = differenza di livello rispetto al tuo (nei limiti della zona).
export const ENCOUNTERS = {
  rapida: { mobs: 1, elites: 0, lvOff: -1, power: 1.0 },
  normale: { mobs: 2, elites: 0, lvOff: 0, power: 1.12 },
  lunga: { mobs: 2, elites: 1, lvOff: 0, power: 1.0 },
  spedizione: { mobs: 2, elites: 1, lvOff: 2, power: 0.95 },
};
export const BALANCE = {
  hpBase: 40, hpLvl: 18, atkBase: 5, atkLvl: 2.1, defBase: 2, defLvl: 1.2, grow: 0.01,
  eliteHp: 1.4, eliteAtk: 1.2,
  bossLvOff: 2, bossPower: 1.3,
  lossRewardPct: 0.4,           // ricompense (XP, oro) se perdi uno scontro di missione
  bossCooldownMin: 30, bossLossCooldownMin: 10,
  bossXpMul: 40, bossGoldMul: 40, bossMats: 25,
};
