'use strict';

const STORAGE_KEY = 'designlab.savedDesigns.v1';
const catalog = {
  'pure-form': { title: 'Pure Form', category: 'INDUSTRIAL / 2026', discipline: 'Industrial minimalism', description: 'Una exploración de forma, contraste y claridad. La composición reduce el ruido para dejar que la identidad hable por sí misma.', color: '#252525', ink: '#f1eee7', brand: 'DESIGNLAB / 001', detail: 'ENERGY / 330 ML' },
  'field-notes': { title: 'Field Notes', category: 'NATURAL / 2026', discipline: 'Botanical packaging', description: 'Una identidad inspirada en la calma de la naturaleza, con una paleta orgánica y una jerarquía tipográfica sencilla.', color: '#b8c3a5', ink: '#20251d', brand: 'BOTANICAL SERIES', detail: 'SPARKLING / 330 ML' },
  'form-follows': { title: 'Form Follows', category: 'EDITORIAL / 2026', discipline: 'Editorial typography', description: 'Una composición editorial donde la tipografía es protagonista y la estructura organiza cada elemento.', color: '#627b91', ink: '#f4f0e8', brand: 'STUDIO EDITION', detail: 'DESIGN RESEARCH' },
  'slow-bloom': { title: 'Slow Bloom', category: 'RETRO MODERN / 2026', discipline: 'Retro contemporary', description: 'Un concepto cálido que combina referencias clásicas con una presentación contemporánea y directa.', color: '#bd6949', ink: '#fff1e5', brand: 'GOOD THINGS TAKE TIME', detail: 'ORANGE / 330 ML' }
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
let savedDesigns = loadSavedDesigns();
let activeFilter = 'all';
let currentDialogId = null;
let currentColor = { background: '#252525', ink: '#f1eee7' };
let toastTimer;

function loadSavedDesigns() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn('No fue posible leer los diseños guardados:', error);
    return [];
  }
}

function persistSavedDesigns() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDesigns));
    renderCustomDesignCards();
    updateFavoriteUI();
    return true;
  } catch (error) {
    showToast('No se pudo guardar. Revisa el almacenamiento del navegador.');
    console.error(error);
    return false;
  }
}

function renderCustomDesignCards() {
  $$('.design-card[data-custom-card]').forEach(card => card.remove());
  const grid = $('#designGrid');
  savedDesigns.filter(item => item.type === 'custom').forEach(item => {
    const card = document.createElement('article');
    card.className = 'design-card';
    card.dataset.id = item.id;
    card.dataset.category = 'custom';
    card.dataset.title = item.title;
    card.dataset.tags = 'custom my collection';
    card.dataset.customCard = 'true';
    card.innerHTML = `<div class="card-visual" style="background:#d6d2c9"><span class="card-number">MY COLLECTION</span><button class="favorite-btn" aria-label="Eliminar ${escapeHTML(item.title)} de guardados" aria-pressed="true">♥</button><div class="product-can"><span class="can-rim"></span><span class="can-label" style="background:${item.color};color:${item.ink}"><small>${escapeHTML(item.brand)}</small><b>${escapeHTML(item.title).toUpperCase().replace(/\s+/g, '<br>')}</b><i>${escapeHTML(item.detail)}</i></span><span class="can-bottom"></span></div><span class="visual-caption">YOUR CUSTOM DESIGN.</span></div><div class="card-info"><div><p class="card-category">CUSTOM / SAVED</p><h3>${escapeHTML(item.title)}</h3></div><span class="card-category">LOCAL</span></div>`;
    grid.appendChild(card);
  });
}

function updateFavoriteUI() {
  $('#favoriteCount').textContent = String(savedDesigns.length);
  $$('.design-card').forEach(card => {
    const button = $('.favorite-btn', card);
    const isSaved = savedDesigns.some(item => item.id === card.dataset.id);
    button.setAttribute('aria-pressed', String(isSaved));
    button.textContent = isSaved ? '♥' : '♡';
  });
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function toggleFavorite(id) {
  const index = savedDesigns.findIndex(item => item.id === id);
  if (index >= 0) {
    savedDesigns.splice(index, 1);
    showToast('Diseño eliminado de tu colección.');
  } else {
    const design = catalog[id];
    if (!design) return;
    savedDesigns.push({ id, title: design.title, type: 'catalog', savedAt: new Date().toISOString() });
    showToast('Diseño guardado en tu colección.');
  }
  persistSavedDesigns();
  if ($('#showFavorites').dataset.active === 'true') applyArchiveFilters();
}

function applyArchiveFilters() {
  const query = $('#designSearch').value.trim().toLowerCase();
  const favoritesOnly = $('#showFavorites').dataset.active === 'true';
  let visible = 0;
  $$('.design-card').forEach(card => {
    const isFavorite = savedDesigns.some(item => item.id === card.dataset.id);
    const matchesFilter = activeFilter === 'all' || card.dataset.category === activeFilter;
    const haystack = `${card.dataset.title} ${card.dataset.tags} ${card.dataset.category}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const show = matchesFilter && matchesQuery && (!favoritesOnly || isFavorite);
    card.hidden = !show;
    if (show) visible++;
  });
  $('#visibleCount').textContent = String(visible).padStart(2, '0');
  $('#totalCount').textContent = String($$('.design-card').length).padStart(2, '0');
  $('#emptyState').hidden = visible !== 0;
}

function openDesignDialog(id) {
  const design = catalog[id];
  if (!design) return;
  currentDialogId = id;
  $('#dialogCategory').textContent = `DESIGN STUDY / ${id.toUpperCase()}`;
  $('#dialogTitle').textContent = design.title;
  $('#dialogDescription').textContent = design.description;
  $('#dialogDiscipline').textContent = design.discipline;
  const visual = $('#dialogVisual');
  visual.className = `dialog-visual ${id === 'pure-form' ? 'visual-industrial' : id === 'field-notes' ? 'visual-natural' : id === 'form-follows' ? 'visual-editorial' : 'visual-retro'}`;
  visual.innerHTML = `<div class="product-can" style="--dialog-can:${design.color}"><span class="can-rim"></span><span class="can-label" style="background:${design.color};color:${design.ink}"><small>${escapeHTML(design.brand)}</small><b>${escapeHTML(design.title).toUpperCase().replace(' ', '<br>')}</b><i>${escapeHTML(design.detail)}</i></span><span class="can-bottom"></span></div>`;
  $('#designDialog').showModal();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function updatePreview() {
  const title = $('#labelTitle').value.trim() || 'YOUR IDEA';
  const brand = $('#labelBrand').value.trim() || 'DESIGNLAB';
  const detail = $('#labelDetail').value.trim() || 'ORIGINAL / 330 ML';
  $('#previewTitle').innerHTML = escapeHTML(title).replace(/\s+/g, '<br>');
  $('#previewBrand').textContent = brand;
  $('#previewDetail').textContent = detail;
  const label = $('.preview-label');
  label.style.backgroundColor = currentColor.background;
  label.style.color = currentColor.ink;
}

function saveCustomDesign(event) {
  event.preventDefault();
  const title = $('#labelTitle').value.trim() || 'YOUR IDEA';
  const design = {
    id: `custom-${Date.now()}`,
    title,
    brand: $('#labelBrand').value.trim() || 'DESIGNLAB',
    detail: $('#labelDetail').value.trim() || 'ORIGINAL / 330 ML',
    color: currentColor.background,
    ink: currentColor.ink,
    type: 'custom',
    savedAt: new Date().toISOString()
  };
  savedDesigns.push(design);
  if (persistSavedDesigns()) {
    $('#formFeedback').textContent = 'DISEÑO GUARDADO EN MY COLLECTION ✓';
    showToast('Tu diseño ya está guardado en este navegador.');
  }
}

function downloadSVG() {
  const title = ($('#labelTitle').value.trim() || 'YOUR IDEA').toUpperCase();
  const brand = $('#labelBrand').value.trim() || 'DESIGNLAB';
  const detail = $('#labelDetail').value.trim() || 'ORIGINAL / 330 ML';
  const titleLines = title.split(/\s+/).slice(0, 3);
  const titleMarkup = titleLines.map((line, index) => `<tspan x="300" dy="${index === 0 ? 0 : 1.05}">${escapeHTML(line)}</tspan>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><rect width="600" height="900" fill="${currentColor.background}"/><g fill="${currentColor.ink}" text-anchor="middle"><text x="300" y="115" font-family="Arial,sans-serif" font-size="22" letter-spacing="4">${escapeHTML(brand)}</text><text x="300" y="390" font-family="Arial,sans-serif" font-size="76" font-weight="700" letter-spacing="-4">${titleMarkup}</text><text x="300" y="790" font-family="Arial,sans-serif" font-size="18" letter-spacing="3">${escapeHTML(detail)}</text></g><path d="M40 40H560M40 860H560" stroke="${currentColor.ink}" opacity=".35"/></svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'designlab-label'}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Etiqueta SVG exportada.');
}

function showFavorites() {
  const button = $('#showFavorites');
  const active = button.dataset.active === 'true';
  button.dataset.active = String(!active);
  button.innerHTML = `${!active ? 'Ver todo' : 'Guardados'} <span id="favoriteCount">${savedDesigns.length}</span>`;
  $('#archive').scrollIntoView({ behavior: 'smooth' });
  applyArchiveFilters();
  showToast(!active ? 'Mostrando tu colección guardada.' : 'Mostrando todo el archivo.');
}

function customizeCurrentConcept() {
  if (!currentDialogId) return;
  const design = catalog[currentDialogId];
  $('#labelTitle').value = design.title.toUpperCase();
  $('#labelBrand').value = design.brand;
  $('#labelDetail').value = design.detail;
  currentColor = { background: design.color, ink: design.ink };
  $$('.swatch').forEach(button => {
    const selected = button.dataset.color === currentColor.background;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  updatePreview();
  $('#designDialog').close();
  $('#laboratorio').scrollIntoView({ behavior: 'smooth' });
}

function initialize() {
  renderCustomDesignCards();
  updateFavoriteUI();
  applyArchiveFilters();
  $$('.filter-btn').forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    $$('.filter-btn').forEach(item => item.classList.toggle('active', item === button));
    applyArchiveFilters();
  }));
  $('#designSearch').addEventListener('input', applyArchiveFilters);
  $$('.favorite-btn').forEach(button => button.addEventListener('click', event => {
    const card = event.currentTarget.closest('.design-card');
    toggleFavorite(card.dataset.id);
  }));
  $('#designGrid').addEventListener('click', event => {
    const button = event.target.closest('.favorite-btn');
    if (!button) return;
    const card = button.closest('.design-card');
    if (!card?.dataset.customCard) return;
    event.stopPropagation();
    savedDesigns = savedDesigns.filter(item => item.id !== card.dataset.id);
    persistSavedDesigns();
    applyArchiveFilters();
    showToast('Diseño personalizado eliminado de tu colección.');
  });
  $$('[data-open]').forEach(button => button.addEventListener('click', () => openDesignDialog(button.dataset.open)));
  $$('.design-card .card-visual').forEach(visual => visual.addEventListener('dblclick', () => openDesignDialog(visual.closest('.design-card').dataset.id)));
  $('#designForm').addEventListener('input', updatePreview);
  $('#designForm').addEventListener('submit', saveCustomDesign);
  $$('.swatch').forEach(button => button.addEventListener('click', () => {
    currentColor = { background: button.dataset.color, ink: button.dataset.ink };
    $$('.swatch').forEach(item => {
      const selected = item === button;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    updatePreview();
  }));
  $('#downloadLabel').addEventListener('click', downloadSVG);
  $('#showFavorites').addEventListener('click', showFavorites);
  $('#dialogClose').addEventListener('click', () => $('#designDialog').close());
  $('#dialogCustomize').addEventListener('click', customizeCurrentConcept);
  $('#designDialog').addEventListener('click', event => {
    if (event.target === $('#designDialog')) $('#designDialog').close();
  });
  const menuToggle = $('#menuToggle');
  menuToggle.addEventListener('click', () => {
    const open = $('#mainNav').classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('#mainNav a').forEach(link => link.addEventListener('click', () => {
    $('#mainNav').classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
  updatePreview();
}

document.addEventListener('DOMContentLoaded', initialize);
