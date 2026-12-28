// Punti statistica: dalla v0.7 non si guadagnano più salendo di livello (crescono da sole le statistiche di base): si COMPRANO con l'oro.
export const POINTS_PER_LEVEL = 0;
export const STAT_KEYS = ['VIT', 'ATK', 'DEF', 'VEL', 'CRT', 'CRD', 'SCH', 'FOR'];
export const STAT_INFO = {
  VIT: { name: 'Vita', perPoint: 6, cap: null, unit: '', combat: true,
    desc: 'Quanti colpi riesci a sopportare prima di cadere. È la base di ogni build, soprattutto per chi sta in prima linea.' },
  ATK: { name: 'Attacco', perPoint: 1, cap: null, unit: '', combat: true,
    desc: 'La forza dei tuoi colpi e delle tue abilità: più Attacco, più danno infliggi.' },
  DEF: { name: 'Difesa', perPoint: 0.6, cap: null, unit: '', combat: true,
    desc: 'Riduce il danno che subisci. Contro nemici di livello alto funziona un po’ meno, quindi non basta da sola.' },
  VEL: { name: 'Velocità', perPoint: 0.5, cap: null, unit: '', combat: true,
    desc: 'Decide quante volte agisci rispetto agli avversari: più Velocità, più turni nello stesso combattimento.' },
  CRT: { name: 'Critico', perPoint: 0.3, cap: 50, unit: '%', combat: true, rating: true,
    desc: 'La probabilità di colpo critico dipende dal tuo VALORE di Critico e dal tuo livello: salendo di livello serve sempre più valore per mantenere la stessa percentuale. Massimo teorico 50%.' },
  CRD: { name: 'Danno critico', perPoint: 1, cap: null, unit: '%', combat: true,
    desc: 'Quanto fa male un colpo critico. Parte dal 150% del danno normale: serve soprattutto se hai già un buon Critico.' },
  SCH: { name: 'Schivata', perPoint: 0.25, cap: 40, unit: '%', combat: true, rating: true,
    desc: 'La probabilità di evitare del tutto un colpo dipende dal tuo VALORE di Schivata e dal tuo livello: salendo di livello serve sempre più valore per mantenere la stessa percentuale. Massimo teorico 40%.' },
  FOR: { name: 'Fortuna', perPoint: 1, cap: null, unit: '', combat: false,
    desc: 'Fa cadere oggetti più rari dalle missioni (circa +1% verso le rarità alte ogni 10 punti, fino a +15%) e dà colpi fortunati con +25% di danno in combattimento.' },
};
export const fmtPerPoint = (k) => (STAT_INFO[k].rating ? `+${String(Math.round(STAT_INFO[k].perPoint * 10))} valore` : `+${String(STAT_INFO[k].perPoint).replace('.', ',')}${STAT_INFO[k].unit}`);
