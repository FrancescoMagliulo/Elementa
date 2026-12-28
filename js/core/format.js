// Formattazione di numeri, durate e statistiche
export const fmtNum = (n) => Math.round(n).toLocaleString('it-IT');
export const round1 = (n) => Math.round(n * 10) / 10;
export const fmtDec = (n) => String(round1(n)).replace('.', ',');
export function fmtDuration(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
  return `${sec}s`;
}
export function fmtMinutes(mins) {
  if (mins >= 60) { const h = mins / 60; return Number.isInteger(h) ? `${h} h` : `${fmtDec(h)} h`; }
  return Number.isInteger(mins) ? `${mins} min` : `${fmtDec(mins)} min`;
}
export const PCT_STATS = ['CRT', 'CRD', 'SCH'];
export function fmtStat(stat, value) {
  if (PCT_STATS.includes(stat)) return `${fmtDec(value)}%`;
  return fmtNum(value);
}
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
