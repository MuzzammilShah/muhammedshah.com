/* Filters on certifications, work projects and personal projects.
   Any page with <div id="year-filter-container"></div> gets a "Year" button. To filter by more,
   name everything there: data-filters="Year, Company, Category". It is still one button, now called
   "Filter", with a group of options for each name.
   More than one option can be chosen in each group. An entry has to match every group that is in use. */

import { createElement } from './create-element.js';
import { getLine } from './project-details.js';

const isProjectPage = /\/(personal|work)-projects\//.test(window.location.pathname);

/** What can be filtered by: the values that an entry has for each */
const FILTERS = {
  Year: getYears,
  Company: (entry) => [getLine(entry, 'Company:')],
  Category: (entry) => [entry.dataset.name]
};

/** Years an entry belongs to. Projects only count their "Timeline:" line, and every year in it:
    "Mar 2020 - Jan 2023" is 2020 to 2023, "Aug 2024 - Present" is 2024 up to this year */
function getYears(entry) {
  if (!isProjectPage) return findYears(entry.textContent);

  const timeline = getLine(entry, 'Timeline:');
  const written = findYears(timeline);
  if (!written.length) return [];

  const isOngoing = /\b(present|since)\b/i.test(timeline);
  const first = Math.min(...written);
  const last = isOngoing ? new Date().getFullYear() : Math.max(...written);
  return Array.from({ length: last - first + 1 }, (_, i) => String(first + i));
}

function findYears(text) {
  return text.match(/\b20\d{2}\b/g) ?? [];
}

const newestFirst = (years) => [...years].sort((a, b) => b - a);

const container = document.getElementById('year-filter-container');
const listeners = [];
let clearFilters = () => {};

/** Clears the filters if they are hiding this entry, so that search can jump to it */
export function revealEntry(entry) {
  if (entry.closest('.year-filter-hidden')) clearFilters();
}

/** Calls this function each time the filters have shown or hidden entries */
export function onFilter(listener) {
  listeners.push(listener);
}

function initFilters(container) {
  const names = container.dataset.filters?.split(', ') ?? ['Year'];

  // Read once, now: work-projects.js changes the entries afterwards
  const entries = [...document.querySelectorAll('.searchable-section')].map((element) => ({
    element,
    values: Object.fromEntries(names.map((name) => [name, FILTERS[name](element)]))
  }));

  const groups = names.map((name) => createGroup(name, [...new Set(entries.flatMap(({ values }) => values[name]))]));
  const filter = createFilter(groups, applyFilters);
  container.append(filter.element);

  function applyFilters() {
    entries.forEach(({ element, values }) => {
      const isMatch = groups.every(({ name, chosen }) => !chosen.size || values[name].some((value) => chosen.has(value)));
      element.classList.toggle('year-filter-visible', isMatch);
      element.classList.toggle('year-filter-hidden', !isMatch);
    });
    hideEmptyLists();
    listeners.forEach((listener) => listener());
  }

  clearFilters = () => {
    filter.clear();
    applyFilters();
  };
}

/* ---------- The options, in a group for each name ---------- */

const ARROW = `
  <svg class="filter-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6"></path>
  </svg>`;

const REMOVE_ICON = `
  <span class="year-remove">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  </span>`;

function createButton(className, text, icon) {
  const button = createElement('button', className);
  button.type = 'button';
  button.innerHTML = icon;
  button.prepend(createElement('span', '', text));
  return button;
}

function createGroup(name, values) {
  const element = createElement('div', 'filter-group');
  const options = (name === 'Year' ? newestFirst(values) : values).map((value) => createButton('year-option', value, REMOVE_ICON));
  element.dataset.name = name;
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', name);
  element.append(...options);
  return { name, element, options, chosen: new Set() };
}

/* ---------- The button, with the groups in its dropdown ---------- */

const SPACE_BELOW = 20; // between the dropdown and the bottom of the window
const LOWEST_HEIGHT = 200; // of the dropdown, when the button is near the bottom of the window

function createFilter(groups, onChange) {
  const isMerged = groups.length > 1;
  const name = isMerged ? 'Filter' : groups[0].name;
  const element = createElement('div', 'filter');
  const button = createButton('year-filter-btn', name, ARROW);
  const buttonText = button.firstElementChild;
  const dropdown = createElement('div', 'year-filter-dropdown');
  dropdown.toggleAttribute('data-lenis-prevent', true); // it scrolls by itself in a low window
  dropdown.classList.toggle('is-merged', isMerged);
  dropdown.append(...groups.map((group) => group.element));
  if (isMerged) groups.forEach((group) => group.element.prepend(createElement('span', 'filter-heading', group.name)));

  const clearButton = createElement('button', 'filter-clear', 'Clear all');
  clearButton.type = 'button';
  dropdown.append(clearButton);
  element.append(button, dropdown);

  /* ---------- Opening and closing ---------- */

  let openedAt = 0;

  function setOpen(isOpen) {
    openedAt = window.scrollY;
    if (isOpen) {
      const room = window.innerHeight - button.getBoundingClientRect().bottom - SPACE_BELOW;
      dropdown.style.maxHeight = `${Math.max(room, LOWEST_HEIGHT)}px`;
    }
    dropdown.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', isOpen);
  }

  function closeOnOutsideEvent(event) {
    if (!element.contains(event.target)) setOpen(false);
  }

  button.addEventListener('click', () => setOpen(!dropdown.classList.contains('open')));
  document.addEventListener('click', closeOnOutsideEvent);
  document.addEventListener('touchstart', closeOnOutsideEvent, { passive: true });
  element.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !element.contains(event.relatedTarget)) setOpen(false);
  });
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    setOpen(false);
    button.focus();
  });
  document.addEventListener('scroll', () => {
    // Stay open at the end of a scroll that was still going on, and when the keyboard reaches an
    // option further down
    const hasScrolledAway = Math.abs(window.scrollY - openedAt) > 50;
    if (hasScrolledAway && !dropdown.querySelector(':focus-visible')) setOpen(false);
  }, { passive: true });

  /* ---------- Choosing ---------- */

  function update() {
    const list = groups.flatMap((group) => (group.name === 'Year' ? newestFirst(group.chosen) : [...group.chosen]));

    groups.forEach(({ options, chosen }) => options.forEach((option) => {
      option.setAttribute('aria-pressed', chosen.has(option.textContent.trim()));
    }));
    if (!list.length) buttonText.textContent = name;
    else buttonText.textContent = isMerged ? `${name}: ${list.length}` : list.join(', ');
    button.setAttribute('aria-label', `${name}: ${list.join(', ') || 'all'}`);
    button.classList.toggle('has-selection', list.length > 0);
    clearButton.hidden = !list.length;
  }

  groups.forEach(({ options, chosen }) => options.forEach((option) => option.addEventListener('click', () => {
    const value = option.textContent.trim();
    if (!chosen.delete(value)) chosen.add(value);
    update();
    onChange();
  })));

  function clear() {
    groups.forEach(({ chosen }) => chosen.clear());
    update();
  }

  clearButton.addEventListener('click', () => {
    clear();
    onChange();
    button.focus(); // the clear button is gone now
  });

  setOpen(false);
  update();

  return { element, clear };
}

/* ---------- Lists without a match ---------- */

/** Hides each list that has nothing left to show, together with the heading above it */
function hideEmptyLists() {
  const lists = [...document.querySelectorAll('.certifications, .work-projects, .projects')];
  lists.forEach((list) => {
    list.hidden = !list.querySelector('.searchable-section:not(.year-filter-hidden)');
    list.previousElementSibling.hidden = list.hidden;
  });

  // Can only happen with several groups: every value on its own comes from an entry on the page
  document.querySelector('.year-filter-empty-message')?.remove();
  if (lists.every((list) => list.hidden)) {
    container.after(createElement('p', 'year-filter-empty-message', 'No projects match these filters.'));
  }
}

if (container) initFilters(container);
