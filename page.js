const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('figcaption');
const counter = viewer.querySelector('output');
const links = [...document.querySelectorAll('.enlarge')];
let current = 0;

function show(link) {
  current = links.indexOf(link);
  // Keep the reader’s settings in the enlarged view.
  const drawing = link.querySelector('svg');
  photo.src = drawing
    ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(drawing))
    : link.href;
  photo.alt = drawing?.getAttribute('aria-label') || link.querySelector('img').alt;
  caption.textContent = link.dataset.title;
  counter.value = (current + 1) + ' / ' + links.length;
}
function step(direction) {
  show(links[(current + direction + links.length) % links.length]);
}
if (typeof viewer.showModal === 'function') {
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(link);
      viewer.showModal();
    });
  }
}
viewer.querySelector('.next').addEventListener('click', () => step(1));
viewer.querySelector('.prev').addEventListener('click', () => step(-1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') step(1);
  if (event.key === 'ArrowLeft') step(-1);
});
viewer.addEventListener('click', event => {
  if (event.target.closest('button:not(.close), .controls, figcaption')) return;
  viewer.close();
});

// Keep the elevation, plan and eye-level study on the same rule.
const input = document.getElementById('bays');
const drawing = document.getElementById('rules');
const adjustment = document.querySelector('.adjustment');
const assembly = document.getElementById('assembly');
const bay = assembly.querySelector('[data-bay]').cloneNode();
const endPier = assembly.lastElementChild;
const perspective = document.getElementById('versions');
const view = perspective.querySelector('img');
const compare = document.querySelector('.compare');
const modes = [...compare.querySelectorAll('button')];

function chooseView(id) {
  for (const button of modes) {
    const selected = button.dataset.mode === id;
    document.getElementById(button.dataset.mode).hidden = !selected;
    button.setAttribute('aria-pressed', String(selected));
  }
}

function renderCount(count) {
  input.value = count;
  const n = input.valueAsNumber;
  const label = n + ' bays';
  input.setAttribute('aria-valuetext', label);
  adjustment.querySelector('output').value = n;
  const row = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const part = bay.cloneNode();
    part.setAttribute('x', i * 88);
    row.append(part);
  }
  endPier.setAttribute('x', n * 88);
  row.append(endPier);
  assembly.replaceChildren(row);
  assembly.setAttribute('transform', 'translate(' + (600 - n * 44) + ' 0)');
  drawing.querySelector('svg').setAttribute('aria-label', 'Elevation and plan of a colonnade with ' + label + '.');
  drawing.dataset.title = label + ' · Illustrative elevation and plan';
  const src = 'assets/arcade-' + n + '.webp';
  perspective.href = src;
  perspective.dataset.title = 'Inside the arcade · ' + label + ' · Illustrative 3D model';
  view.src = src;
  view.alt = 'View along ' + label + ' of a model arcade. Light falls between the columns on the right and across the tiled floor.';
  document.getElementById('count').textContent = label;
}
input.addEventListener('input', () => renderCount(input.value));
adjustment.querySelector('button').addEventListener('click', () => renderCount(input.defaultValue));
for (const button of modes) button.addEventListener('click', () => chooseView(button.dataset.mode));

// Older links point directly to the drawing or the interior view.
function followViewLink() {
  const id = location.hash.slice(1);
  if (id === 'versions' || id === 'rules') {
    chooseView(id);
    document.getElementById(id).scrollIntoView();
  }
}
renderCount(input.value);
adjustment.hidden = compare.hidden = false;
chooseView('versions');
followViewLink();
window.addEventListener('hashchange', followViewLink);
