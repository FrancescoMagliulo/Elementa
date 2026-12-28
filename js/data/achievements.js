// Imprese permanenti (3 gradi ciascuna) e obiettivi giornalieri. Le chiavi "key" sono contatori in state.track.counters
// (oppure valori speciali calcolati: level, archivePct, maxPlus, mountStage, companions).
export const ACHIEVEMENTS = [
  { id: 'missioni', name: 'Esploratore', text: 'Completa missioni', key: 'missions', tiers: [10, 50, 250] },
  { id: 'vittorie', name: 'Cacciatore', text: 'Vinci scontri', key: 'wins', tiers: [10, 60, 300] },
  { id: 'nemici', name: 'Sterminatore', text: 'Sconfiggi nemici', key: 'kills', tiers: [25, 150, 800] },
  { id: 'boss', name: 'Ammazzagiganti', text: 'Sconfiggi boss di zona', key: 'bossKills', tiers: [1, 5, 20] },
  { id: 'forgia', name: 'Fabbro', text: 'Forgia oggetti', key: 'crafted', tiers: [1, 5, 20] },
  { id: 'potenzia', name: 'Maestro del Martello', text: 'Potenzia con successo', key: 'upgrades', tiers: [5, 30, 120] },
  { id: 'plus', name: 'Perfezionista', text: 'Porta un oggetto al massimo potenziamento', key: 'maxPlus', tiers: [5, 8, 10], show: (v) => `+${v}` },
  { id: 'fusioni', name: 'Alchimista', text: 'Crea oggetti ibridi', key: 'fused', tiers: [1, 5, 15] },
  { id: 'epici', name: 'Collezionista', text: 'Trova oggetti epici o migliori', key: 'epicFound', tiers: [5, 30, 120] },
  { id: 'leggendari', name: 'Cercatore di Leggende', text: 'Trova oggetti leggendari', key: 'legendFound', tiers: [1, 4, 12] },
  { id: 'livello', name: 'Eroe', text: 'Raggiungi il livello', key: 'level', tiers: [10, 30, 50] },
  { id: 'oro', name: 'Tesoriere', text: 'Guadagna oro', key: 'goldEarned', tiers: [10000, 200000, 2000000] },
  { id: 'dungeon', name: 'Signore dei Portali', text: 'Completa i super dungeon (portale più alto)', key: 'dungeonBest', tiers: [1, 5, 10] },
  { id: 'torre', name: 'Scalatore della Torre', text: 'Raggiungi un piano della Torre infinita', key: 'towerBest', tiers: [10, 30, 75] },
  { id: 'ascesi', name: 'Equipaggiamento dell’Ascesa', text: 'Ottieni pezzi Ascesi', key: 'ascesiFound', tiers: [1, 5, 15] },
  { id: 'firma', name: 'Arma Leggendaria', text: 'Ottieni armi firma', key: 'sigFound', tiers: [1, 3, 9] },
  { id: 'mitici', name: 'Oltre la Leggenda', text: 'Ottieni oggetti Mitici', key: 'mythicFound', tiers: [1, 3, 8] },
  { id: 'scavi', name: 'Scavatore', text: 'Completa scavi nella miniera', key: 'digsDone', tiers: [5, 40, 200] },
  { id: 'miniera', name: 'Minatore', text: 'Porta la miniera al livello', key: 'mineLevel', tiers: [5, 12, 20] },
  { id: 'pietre', name: 'Gemmologo', text: 'Estrai pietre', key: 'stonesMined', tiers: [500, 5000, 50000] },
  { id: 'gradi', name: 'Pietra Perfetta', text: 'Ottieni una pietra del grado', key: 'bestGrade', tiers: [4, 6, 8] },
  { id: 'rinascita', name: 'Rinato', text: 'Compi Rinascite', key: 'rebirths', tiers: [1, 3, 10] },
  { id: 'archivio', name: 'Archivista', text: 'Completa il Grande Archivio (%)', key: 'archivePct', tiers: [25, 50, 100], show: (v) => `${v}%` },
  { id: 'compagni', name: 'Capitano', text: 'Recluta compagni', key: 'companions', tiers: [1, 3, 9] },
  { id: 'cavalcatura', name: 'Cavaliere', text: 'Porta la cavalcatura allo stadio', key: 'mountStage', tiers: [2, 3, 5] },
  { id: 'cavalcatura2', name: 'Domatore', text: 'Porta la cavalcatura al livello', key: 'mountLevel', tiers: [10, 30, 50] },
];
export const ACH_REWARD = [{ gold: 500, xp: 0.10 }, { gold: 3000, xp: 0.30 }, { gold: 15000, xp: 0.80 }]; // xp = quota del livello attuale
export const DAILY_POOL = [
  { id: 'missions', text: 'Completa 3 missioni', key: 'missions', n: 3 },
  { id: 'wins', text: 'Vinci 5 scontri', key: 'wins', n: 5 },
  { id: 'kills', text: 'Sconfiggi 10 nemici', key: 'kills', n: 10 },
  { id: 'craft', text: 'Usa la forgia 2 volte (forgia, potenzia, riforgia o fondi)', key: 'craftOps', n: 2 },
  { id: 'dismantle', text: 'Smantella 5 oggetti', key: 'dismantled', n: 5 },
  { id: 'boss', text: 'Sfida un boss di zona', key: 'bossFights', n: 1 },
  { id: 'loot', text: 'Trova 8 oggetti', key: 'itemsFound', n: 8 },
];
export const DAILY_REWARD = (level) => ({ gold: 80 * level + 150, xp: 0.04 });
export const DAILY_BONUS = (level) => ({ gold: 250 * level + 400, xp: 0.10 });
