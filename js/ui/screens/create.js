// Creazione del personaggio: nome -> fazione -> sottoclasse -> aspetto (aspetto, aura, titolo)
import { ELEMENTS, ELEMENT_IDS } from '../../data/elements.js';
import { subclassesOf, SUBCLASSES } from '../../data/classes.js';
import { SUB_GEAR, weaponTrait } from '../../data/gear.js';
import { looksOf, LOOK_MAP, lookArt, AURAS, AURA_MAP, TITLES } from '../../data/appearance.js';
import { VERSION } from '../../core/version.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { elementIcon } from '../icons.js';
export const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9' ]{3,16}$/;
export function createScreen() {
  const c = ui.create; const el = c.element ? ELEMENTS[c.element] : null;
  const nameOk = NAME_RE.test(c.name.trim()); const ready = nameOk && c.element && c.subclass && c.look;
  const aura = (AURA_MAP[c.aura] && AURA_MAP[c.aura].color) || (el && el.glow) || '#d4a94f';
  const elementCards = ELEMENT_IDS.map((id) => { const e = ELEMENTS[id]; return `
    <button type="button" class="pick-card el-${id} ${c.element === id ? 'selected' : ''}" data-act="create-element" data-id="${id}">
      <div class="emblem el-${id}">${elementIcon(id)}</div>
      <div class="pick-body"><h3>${e.name}</h3><p class="tag">${e.tagline}</p>
        <p class="passive"><b>${e.passiveName}.</b> ${e.passiveText}</p><p class="bonus">${e.bonusText}</p>
        <p class="muted small">${e.playstyle}</p>
        <p class="muted small">Vantaggio su ${ELEMENTS[e.beats].name} · Debole contro ${ELEMENTS[e.weakTo].name}</p></div></button>`; }).join('');
  const subCards = el ? subclassesOf(c.element).map((s) => { const g = SUB_GEAR[s.id]; return `
    <button type="button" class="pick-card pick-sub el-${c.element} ${c.subclass === s.id ? 'selected' : ''}" data-act="create-sub" data-id="${s.id}">
      <div class="pick-body"><h3>${s.name} <span class="role">${s.role}</span></h3>
        <p class="passive"><b>Passiva.</b> ${s.passive}</p>
        ${s.abilities.map((a) => `<p class="ability"><b>${a.name}</b> <span class="muted">(${a.lv === 1 ? 'dall’inizio' : `livello ${a.lv}`})</span> · ${a.text}</p>`).join('')}
        <p class="ability"><b>Arma:</b> ${g.arma[0]} â†’ ${g.arma[2]} · <i>${weaponTrait(s.id).name}</i>: ${weaponTrait(s.id).text}${s.shield ? ' · <b>Usa lo scudo</b>' : ''}</p>
        <p class="build-line">â˜… ${s.build}</p></div></button>`; }).join('') : '';
  let looks = '';
  if (el) {
    const lookCards = looksOf(c.element).map((l) => `
      <button type="button" class="look-card ${c.look === l.id ? 'selected' : ''}" style="--aura:${aura}" data-act="create-look" data-id="${l.id}">
        <img src="${lookArt(l.id)}" alt="${esc(l.label)}" loading="lazy"><span class="look-name">${l.label}<small>${l.gender}</small></span></button>`).join('');
    const auraDots = AURAS.map((a) => `<button type="button" class="aura-dot ${c.aura === a.id ? 'selected' : ''}" style="--ac:${a.color || el.glow}" data-act="create-aura" data-id="${a.id}" aria-label="Aura ${a.name}" title="${a.name}"></button>`).join('');
    const titleOpts = TITLES.map((t) => `<option value="${esc(t)}" ${c.title === t ? 'selected' : ''}>${t || 'Nessun titolo'}</option>`).join('');
    const look = LOOK_MAP[c.look];
    const preview = look ? `<div class="doll-char preview" style="--aura:${aura}"><img src="${lookArt(look.id)}" alt="Anteprima dell'eroe">
        <div class="plate"><b>${esc(c.name.trim() || 'Il tuo eroe')}</b>${c.title ? `<small>«${esc(c.title)}»</small>` : ''}
        <small class="muted">${el.name}${c.subclass ? ` · ${SUBCLASSES[c.subclass].name}` : ''}</small></div></div>` : '';
    looks = `<h2 class="section-title"><span>4</span> Il tuo aspetto</h2><div class="look-grid">${lookCards}</div>
      <h4 class="sub">Aura</h4><div class="aura-row">${auraDots}</div><p class="muted small">${AURA_MAP[c.aura].name}: il colore che avvolge il tuo eroe.</p>
      <h4 class="sub">Titolo</h4><select class="text-input" data-change="create-title">${titleOpts}</select>
      <p class="muted small">Potrai cambiare aspetto, aura, titolo e nome quando vuoi dalla schermata Eroe.</p>${preview}`;
  }
  return `<div class="create"><header class="create-head"><div class="logo">ELEMENTA</div><p>Tre elementi. Un solo destino. Crea il tuo eroe.</p></header>
    <h2 class="section-title"><span>1</span> Il tuo nome</h2>
    <input class="text-input" id="name-input" type="text" maxlength="16" autocomplete="off" placeholder="Nome dell'eroe (3-16 caratteri)" value="${esc(c.name)}" data-input="create-name">
    ${c.name && !nameOk ? '<p class="warn small">Usa da 3 a 16 caratteri: lettere, numeri, spazi o apostrofi.</p>' : ''}
    <h2 class="section-title"><span>2</span> Scegli la fazione</h2><div class="pick-list">${elementCards}</div>
    ${el ? `<h2 class="section-title"><span>3</span> Scegli la sottoclasse</h2><div class="pick-list">${subCards}</div>` : ''}
    ${looks}
    <div class="create-foot"><button type="button" class="btn btn-primary btn-lg" data-act="create-start" ${ready ? '' : 'disabled'}>
      ${ready ? `Inizia l'avventura come ${esc(c.name.trim())}` : 'Completa le scelte per iniziare'}</button>
      ${ready ? `<p class="muted small center">${el.name} · ${SUBCLASSES[c.subclass].name}</p>` : ''}<p class="muted small center">v${VERSION}</p></div></div>`;
}
