// Creazione del personaggio: nome -> elemento -> sottoclasse
import { ELEMENTS, ELEMENT_IDS } from '../../data/elements.js';
import { subclassesOf, SUBCLASSES } from '../../data/classes.js';
import { VERSION } from '../../core/version.js';
import { ui } from '../uistate.js';
import { esc } from '../dom.js';
import { elementIcon } from '../icons.js';

export const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9' ]{3,16}$/;

export function createScreen() {
  const c = ui.create;
  const el = c.element ? ELEMENTS[c.element] : null;
  const nameOk = NAME_RE.test(c.name.trim());
  const ready = nameOk && c.element && c.subclass;

  const elementCards = ELEMENT_IDS.map((id) => {
    const e = ELEMENTS[id];
    return `<button type="button" class="pick-card el-${id} ${c.element === id ? 'selected' : ''}" data-act="create-element" data-id="${id}">
      <div class="emblem el-${id}">${elementIcon(id)}</div>
      <div class="pick-body">
        <h3>${e.name}</h3>
        <p class="tag">${e.tagline}</p>
        <p class="passive"><b>${e.passiveName}.</b> ${e.passiveText}</p>
        <p class="bonus">${e.bonusText}</p>
        <p class="muted small">${e.playstyle}</p>
        <p class="muted small">Vantaggio su ${ELEMENTS[e.beats].name} · Debole contro ${ELEMENTS[e.weakTo].name}</p>
      </div>
    </button>`;
  }).join('');

  const subCards = el ? subclassesOf(c.element).map((s) => `
    <button type="button" class="pick-card pick-sub el-${c.element} ${c.subclass === s.id ? 'selected' : ''}" data-act="create-sub" data-id="${s.id}">
      <div class="pick-body">
        <h3>${s.name} <span class="role">${s.role}</span></h3>
        <p class="passive"><b>Passiva.</b> ${s.passive}</p>
        <p class="ability"><b>${s.ability.name}.</b> ${s.ability.text}</p>
      </div>
    </button>`).join('') : '';

  return `
  <div class="create">
    <header class="create-head">
      <div class="logo">ELEMENTA</div>
      <p>Tre elementi. Un solo destino. Crea il tuo eroe.</p>
    </header>

    <h2 class="section-title"><span>1</span> Il tuo nome</h2>
    <input class="text-input" id="name-input" type="text" maxlength="16" autocomplete="off"
      placeholder="Nome dell'eroe (3-16 caratteri)" value="${esc(c.name)}" data-input="create-name">
    ${c.name && !nameOk ? '<p class="warn small">Usa da 3 a 16 caratteri: lettere, numeri, spazi o apostrofi.</p>' : ''}

    <h2 class="section-title"><span>2</span> Scegli l'elemento</h2>
    <div class="pick-list">${elementCards}</div>

    ${el ? `<h2 class="section-title"><span>3</span> Scegli la sottoclasse</h2>
    <div class="pick-list">${subCards}</div>` : ''}

    <div class="create-foot">
      <button type="button" class="btn btn-primary btn-lg" data-act="create-start" ${ready ? '' : 'disabled'}>
        ${ready ? `Inizia l'avventura come ${esc(c.name.trim())}` : 'Completa le scelte per iniziare'}
      </button>
      ${ready ? `<p class="muted small center">${el.name} · ${SUBCLASSES[c.subclass].name}</p>` : ''}
      <p class="muted small center">v${VERSION}</p>
    </div>
  </div>`;
}
