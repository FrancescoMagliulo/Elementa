// Cavalcature (v0.11): hanno un livello (1-50) e dell'esperienza. Ogni livello dà bonus permanenti all'eroe; dal livello 10 hanno anche
// un'abilità di battaglia che si potenzia con gli stadi (5 stadi illustrati). Salgono di livello giocando (una quota dell'esperienza che guadagni)
// oppure nutrendole con l'oro. Sono sempre con l'eroe; se ne possono avere tre (una per elemento) ma ne usi una alla volta.
export const EGG_LEVEL = 20;
export const HATCH_MIN = 60;
export const MOUNT_MAX = 50;
export const STAGE_AT = [1, 10, 20, 32, 45];                       // livello della cavalcatura a cui inizia ogni stadio
export const mountStage = (lv) => STAGE_AT.filter((l) => lv >= l).length;
export const nextStageAt = (lv) => STAGE_AT.find((l) => l > lv) || null;
export const SKILL_AT = 10;                                         // livello da cui ha l'abilità di battaglia (stadio 2)
// Esperienza necessaria per passare dal livello lv a lv+1, e quota dell'esperienza dell'eroe che va alla cavalcatura attiva
export const mountXpNeed = (lv) => Math.round(150 * Math.pow(lv, 1.45));
export const MOUNT_XP_SHARE = 0.09;
export const OTHER_SHARE = 0.3;                                     // le cavalcature non in uso ricevono il 30% di quella quota
export const FEED_SHARE = 0.3;                                      // un pasto dà il 30% dell'esperienza del livello
export const feedCost = (lv) => Math.round(60 * lv * lv + 500);
export const NEW_EGG = { gold: 10000, matId: 'perle', matName: 'Perle dell’Abisso', matN: 40 };
export const NEW_EGG_MIN_LEVEL = 25;                                // serve una cavalcatura almeno a questo livello per comprare l'uovo di un altro elemento
const r1 = (n) => Math.round(n * 10) / 10;
export const MOUNTS = {
  aria: { name: 'Grifone', stages: ['Cucciolo di Grifone', 'Grifone del Vento', 'Grifone della Tempesta', 'Grifone Ancestrale', 'Grifone Divino'],
    focus: 'Attacco, Velocità e tempo delle missioni', skill: 'Picchiata dall’alto' },
  terra: { name: 'Cinghiale', stages: ['Cucciolo di Roccia', 'Cinghiale di Pietra', 'Cinghiale Titano', 'Cinghiale Ancestrale', 'Cinghiale Divino'],
    focus: 'Difesa, riduzione dei danni e bottino extra', skill: 'Pelle di Roccia' },
  acqua: { name: 'Ippocampo', stages: ['Cucciolo di Ippocampo', 'Ippocampo di Corallo', 'Ippocampo Abissale', 'Ippocampo Ancestrale', 'Ippocampo Divino'],
    focus: 'Vita, cure e progressi offline', skill: 'Marea Vitale' },
};
// Bonus permanenti al livello lv (valori già pronti per le statistiche dell'eroe)
export function mountBonus(el, lv) {
  if (!lv || lv < 1) return {};
  const b = { pctVIT: 0.2 * lv, pctATK: 0.2 * lv, pctDEF: 0.2 * lv };
  if (el === 'aria') { b.pctATK = 0.26 * lv; b.timeRed = 0.18 * lv; b.pctVEL = 0.14 * lv; b.flatCRT = 0.04 * lv; }
  else if (el === 'terra') { b.pctDEF = 0.3 * lv; b.dmgRed = 0.1 * lv; b.extraRollChance = 0.4 * lv; }
  else if (el === 'acqua') { b.pctVIT = 0.3 * lv; b.healPct = 0.4 * lv; b.flatSCH = 0.05 * lv; b.offlineCapBonusH = 0.1 * lv; }
  for (const k of Object.keys(b)) b[k] = r1(b[k] * (k === 'timeRed' ? 1.3 : k === 'offlineCapBonusH' ? 1 : 1.5));
  return b;
}
const f = (v) => String(v).replace('.', ',');
const LABEL = {
  pctVIT: (v) => `+${f(v)}% Vita`, pctATK: (v) => `+${f(v)}% Attacco`, pctDEF: (v) => `+${f(v)}% Difesa`, pctVEL: (v) => `+${f(v)}% Velocità`,
  flatCRT: (v) => `+${Math.round(v * 10)} valore Critico`, flatSCH: (v) => `+${Math.round(v * 10)} valore Schivata`, timeRed: (v) => `-${f(v)}% tempo delle missioni`,
  dmgRed: (v) => `-${f(v)}% danni subiti`, extraRollChance: (v) => `${f(v)}% di un tiro di bottino extra`, healPct: (v) => `+${f(v)}% cure ricevute`,
  offlineCapBonusH: (v) => `+${f(v)} h di progressi offline`,
};
export const mountBonusLines = (el, lv) => Object.entries(mountBonus(el, lv)).map(([k, v]) => LABEL[k](v));
// Abilità di battaglia (usata dall'eroe, mai dai compagni). Restituisce i parametri per il motore di combattimento, oppure null sotto il livello 10.
export function mountCombat(el, lv) {
  const st = mountStage(lv || 0); if (!lv || lv < SKILL_AT) return null;
  if (el === 'aria') return { name: MOUNTS.aria.skill, open: 0.5 + 0.04 * lv, openAll: st >= 4, gauge: st >= 3 ? 400 : 0, crt: st >= 2 ? 3 + 0.12 * lv : 0 };
  if (el === 'terra') return { name: MOUNTS.terra.skill, shield: ((4 + 0.34 * lv) / 100) * (st >= 3 ? 1.35 : 1), shieldT: st >= 4 ? 5 : 3 };
  return { name: MOUNTS.acqua.skill, regen: ((0.35 + 0.03 * lv) / 100) * (st >= 3 ? 1.4 : 1), shield: st >= 4 ? 0.08 : 0, shieldT: 3 };
}
// Descrizione dell'abilità al livello attuale
export function mountSkillText(el, lv) {
  if (!lv || lv < SKILL_AT) return `Si sblocca al livello ${SKILL_AT} della cavalcatura.`;
  const c = mountCombat(el, lv); const st = mountStage(lv);
  if (el === 'aria') return `Aprendo lo scontro colpisce ${c.openAll ? 'tutti i nemici' : 'il primo nemico'} per il ${Math.round(100 * c.open * (c.openAll ? 0.9 : 1))}% del tuo Attacco${c.gauge ? ' e ti fa agire per primo' : ''}${c.crt ? `, e per tutto lo scontro hai +${Math.round(c.crt)}% di probabilità critica` : ''}.${st < 3 ? ' Allo stadio 3 ti fa agire per primo, al 4 colpisce tutti.' : st < 4 ? ' Allo stadio 4 colpisce tutti i nemici.' : ''}`;
  if (el === 'terra') return `A inizio scontro ti dà uno scudo del ${f(r1(c.shield * 100))}% della Vita massima, per ${c.shieldT} turni.${st < 3 ? ' Allo stadio 3 lo scudo è più forte, al 4 dura di più.' : st < 4 ? ' Allo stadio 4 dura 5 turni.' : ''}`;
  return `A ogni tuo turno recuperi il ${f(r1(c.regen * 100))}% della Vita massima${c.shield ? ` e inizi lo scontro con uno scudo dell’${Math.round(c.shield * 100)}%` : ''}.${st < 3 ? ' Allo stadio 3 cura di più, al 4 aggiunge uno scudo iniziale.' : st < 4 ? ' Allo stadio 4 aggiunge uno scudo iniziale.' : ''}`;
}
