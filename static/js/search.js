/* Search popup: opens with the search icon or Cmd/Ctrl + K, moves with the arrow keys.
   What it searches and how it matches is in search-index.js. */

import { findWords, loadSearch } from './search-index.js';
import { navigateToSection } from './navigation.js';

const defaultSuggestions = [
  'Artificial Intelligence',
  'Machine Learning',
  'Neural Network',
  'Documentation',
  'Web Development'
];

const EXCERPT_LENGTH = 160;

const modal = document.getElementById('search-modal');
const input = document.getElementById('search-input');
const clearButton = document.getElementById('search-clear-button');
const status = document.getElementById('search-status');
const list = document.getElementById('search-results');

/* ---------- Building the list ----------
   Text always goes in through textContent or append, never as HTML, so nothing needs escaping. */

function createElement(tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Adds the text to an element, with the matching words marked */
function appendMarked(element, text, words) {
  let position = 0;
  for (const { start, end } of findWords(text, words)) {
    element.append(text.slice(position, start), createElement('mark', '', text.slice(start, end)));
    position = end;
  }
  element.append(text.slice(position));
  return element;
}

/** The part of the text with the most different matching words in it */
function getExcerpt(text, words) {
  const found = findWords(text, words);
  let best = { start: 0, count: 0 };

  for (const { start } of found) {
    const nearby = found.filter((word) => word.start >= start && word.end <= start + EXCERPT_LENGTH - 40);
    const count = new Set(nearby.map((word) => text.slice(word.start, word.end).toLowerCase())).size;
    if (count > best.count) best = { start, count };
  }

  // Start a little before the match, and cut between words
  const from = best.start > 40 ? text.indexOf(' ', best.start - 40) + 1 : 0;
  const isEnd = from + EXCERPT_LENGTH >= text.length;
  const to = isEnd ? text.length : text.lastIndexOf(' ', from + EXCERPT_LENGTH);
  return `${from > 0 ? '… ' : ''}${text.slice(from, to)}${isEnd ? '' : ' …'}`;
}

function createResult({ url, title, page, category, text, isExternal, words }) {
  const link = createElement('a', 'search-option');
  link.href = url;
  link.dataset.words = JSON.stringify(words);
  if (isExternal) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  const place = [page, category].filter((name, i, names) => name && names.indexOf(name) === i).join(' › ');
  link.append(
    appendMarked(createElement('strong', ''), title, words),
    createElement('span', 'search-place', isExternal ? `${place} ↗` : place),
    appendMarked(createElement('p', ''), getExcerpt(text, words), words)
  );
  return link;
}

function createSuggestion(text) {
  const button = createElement('button', 'search-option search-suggestion', text);
  button.type = 'button';
  return button;
}

/* ---------- Selection: the option that Enter opens ---------- */

let selected = null;

function select(option) {
  selected?.setAttribute('aria-selected', 'false');
  selected = option ?? null;
  selected?.setAttribute('aria-selected', 'true');

  if (selected) input.setAttribute('aria-activedescendant', selected.id);
  else input.removeAttribute('aria-activedescendant');
}

function moveSelection(step) {
  const options = [...list.children];
  if (!options.length) return;

  const current = options.indexOf(selected);
  const next = current === -1 && step < 0 ? options.length - 1 : (current + step + options.length) % options.length;
  select(options[next]);
  selected.scrollIntoView({ block: 'nearest' });
}

/* ---------- Showing suggestions and results ---------- */

function show(message, options = []) {
  options.forEach((option, i) => {
    option.id = `search-option-${i}`;
    option.role = 'option';
    option.tabIndex = -1; // reached with the arrow keys instead
  });
  status.textContent = message;
  list.replaceChildren(...options);
  list.scrollTop = 0;
  select(null);
}

function showResults(query, { isExact, results }) {
  const count = `${results.length} ${isExact ? '' : 'similar '}result${results.length === 1 ? '' : 's'}`;

  if (!results.length) show(`No results for “${query}”`);
  else show(isExact ? count : `No exact match, showing ${count}`, results.map(createResult));
  select(list.firstElementChild);
}

async function update() {
  const query = input.value.trim();
  clearButton.hidden = !query;
  if (!query) {
    show('Try searching for', defaultSuggestions.map(createSuggestion));
    return;
  }

  const slowLoad = setTimeout(() => show('Loading…'), 100);
  const isCurrent = () => modal.open && query === input.value.trim();
  try {
    const search = await loadSearch();
    if (isCurrent()) showResults(query, search(query));
  } catch (error) {
    console.error('Search could not load:', error);
    if (isCurrent()) show('Search could not load. Check your connection and try again.');
  } finally {
    clearTimeout(slowLoad);
  }
}

function searchFor(text) {
  input.value = text;
  input.focus({ preventScroll: true });
  update();
}

/* ---------- Phones ----------
   The keyboard covers part of the window, and Safari may also push the visible part down. The
   popup follows the visible part (see search.css), or its top could end up out of sight. */

const visibleArea = window.visualViewport;

function followVisibleArea() {
  if (!modal.open) return;
  modal.style.setProperty('--visible-top', `${visibleArea.offsetTop}px`);
  modal.style.setProperty('--visible-height', `${visibleArea.height}px`);
}

visibleArea.addEventListener('resize', followVisibleArea);
visibleArea.addEventListener('scroll', followVisibleArea);

// A finger may scroll the results, and nothing else
modal.addEventListener('touchmove', (event) => {
  const isScrollingList = list.contains(event.target) && list.scrollHeight > list.clientHeight;
  if (!isScrollingList && event.touches.length === 1) event.preventDefault();
}, { passive: false });

/* ---------- Opening, closing and choosing ---------- */

function openSearch() {
  modal.showModal();
  followVisibleArea();
  searchFor('');
  loadSearch().catch(() => {}); // get ready while the visitor types. update() reports errors
}

document.querySelector('.search-icon').addEventListener('click', openSearch);
document.querySelector('.search-close-button').addEventListener('click', () => modal.close());
clearButton.addEventListener('click', () => searchFor(''));
input.addEventListener('input', update);

document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (modal.open) modal.close();
  else openSearch();
});

input.addEventListener('keydown', (event) => {
  if (event.isComposing) return; // still choosing a character, for example in Japanese

  if (event.key === 'ArrowDown') moveSelection(1);
  else if (event.key === 'ArrowUp') moveSelection(-1);
  else if (event.key === 'Enter') selected?.click();
  else return;
  event.preventDefault();
});

// Click on the dimmed area around the popup
modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
});

list.addEventListener('mousemove', (event) => {
  const option = event.target.closest('.search-option');
  if (option && option !== selected) select(option);
});

list.addEventListener('click', (event) => {
  const option = event.target.closest('.search-option');
  if (!option) return;

  if (option.matches('.search-suggestion')) {
    searchFor(option.textContent);
    return;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey) return; // the browser opens a new tab
  modal.close();
  if (option.target === '_blank') return;

  event.preventDefault();
  navigateToSection(option.href, JSON.parse(option.dataset.words));
});
