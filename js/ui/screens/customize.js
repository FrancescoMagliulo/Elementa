// Finestra "Personalizza": cambia aspetto, aura, titolo e nome in qualsiasi momento (gratis)
import { ELEMENTS } from '../../data/elements.js';
import { looksOf, lookArt, AURAS, TITLES, auraColor } from '../../data/appearance.js';
import { esc } from '../dom.js';
export function customizeModalHtml(state) {
  const p = state.player; const el = ELEMENTS[p.element]; const aura = auraColor(p);
  const looks = looksOf(p.element).map((l) => `<button type="button" class="look-card ${p.look === l.id ? 'selected' : ''}" style="--aura:${aura}" data-act="custom-look" data-id="${l.id}">
      <img src="${lookArt(l.id)}" alt="${esc(l.label)}" loading="lazy"><span class="look-name">${l.label}<small>${l.gender}</small></span></button>`).join('');
  const auras = AURAS.map((a) => `<button type="button" class="aura-dot ${p.aura === a.id ? 'selected' : ''}" style="--ac:${a.color || el.glow}" data-act="custom-aura" data-id="${a.id}" aria-label="Aura ${a.name}" title="${a.name}"></button>`).join('');
  const titles = TITLES.map((t) => `<option value="${esc(t)}" ${p.title === t ? 'selected' : ''}>${t || 'Nessun titolo'}</option>`).join('');
  return `<h3>Personalizza l'eroe</h3>
    <p class="muted small">Le modifiche sono gratuite e si salvano subito. Fazione e sottoclasse restano quelle scelte. Ogni aspetto nuovo che provi entra nel Grande Archivio.</p>
    <h4 class="sub">Nome</h4><input class="text-input" type="text" maxlength="16" autocomplete="off" value="${esc(p.name)}" data-change="custom-name">
    <h4 class="sub">Aspetto · ${el.name}</h4><div class="look-grid">${looks}</div>
    <h4 class="sub">Aura</h4><div class="aura-row">${auras}</div>
    <h4 class="sub">Titolo</h4><select class="text-input" data-change="custom-title">${titles}</select>
    <button type="button" class="btn btn-primary btn-block" data-act="close-modal">Fatto</button>`;
}
