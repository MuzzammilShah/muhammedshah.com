/* Search popup.
   The first time it opens, it downloads the pages listed below and indexes every
   element with the class "searchable-section". */

import { navigateToSection } from './navigation.js';

const pagesToIndex = [
  { page: 'Overview', url: '/' },
  { page: 'Work Experience', url: '/work-experience/' },
  { page: 'Work Projects', url: '/work-projects/' },
  { page: 'Certifications', url: '/certifications/' },
  { page: 'Personal Projects', url: '/personal-projects/' },
  { page: 'Education', url: '/education/' }
];

const defaultSuggestions = [
  'Artificial Intelligence',
  'Machine Learning',
  'Neural Network',
  'Documentation',
  'Web Development'
];

const modal = document.getElementById('search-modal');
const input = document.getElementById('search-input');
const clearButton = document.getElementById('search-clear-button');
const results = document.getElementById('search-results');

/* ---------- Index ---------- */

const searchIndex = []; // one entry per page, in the order of pagesToIndex
let indexStarted = false;

async function buildSearchIndex() {
  if (indexStarted) return;
  indexStarted = true;

  await Promise.all(pagesToIndex.map(async ({ page, url }, position) => {
    try {
      const response = await fetch(url);
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');

      const sections = [...doc.querySelectorAll('.searchable-section')].map((section) => ({
        id: section.id,
        name: section.dataset.name || section.querySelector('h3')?.textContent || '',
        content: section.textContent.replace(/\s+/g, ' ').trim()
      }));

      searchIndex[position] = { page, url, sections };
    } catch (error) {
      console.error(`Error indexing ${url}:`, error);
    }
  }));
}

/* ---------- Results ---------- */

function showSuggestions() {
  results.innerHTML = '<li class="suggestion-header">Frequently searched:</li>'
    + defaultSuggestions.map((text) => `<li class="search-suggestion"><span>${text}</span></li>`).join('');
}

function showResults(query) {
  const matches = searchIndex.flatMap(({ page, url, sections }) =>
    sections
      .filter((section) => section.content.toLowerCase().includes(query))
      .map((section) => ({ page, url, ...section }))
  );

  if (!matches.length) {
    results.innerHTML = '<li>No results found</li>';
    return;
  }

  const highlight = (text) =>
    text.replace(new RegExp(query, 'gi'), (match) => `<span class="highlight">${match}</span>`);

  results.innerHTML = matches
    .map(({ page, url, id, name, content }) => `
      <li data-url="${url}" data-section="${id}">
        <strong>${page} > ${name}</strong>
        <p>${highlight(content)}</p>
      </li>`)
    .join('');
}

let typingTimer;

function updateResults() {
  const query = input.value.trim().toLowerCase();
  clearTimeout(typingTimer);
  clearButton.style.display = query ? 'block' : 'none';

  if (query) typingTimer = setTimeout(() => showResults(query), 300);
  else showSuggestions();
}

/* ---------- Open and close ---------- */

function resetSearch() {
  input.value = '';
  updateResults();
  input.focus();
}

function openSearch() {
  modal.style.display = 'flex';
  resetSearch();
  buildSearchIndex();
}

function closeSearch() {
  modal.style.display = 'none';
}

if (modal) { // My Space has no search popup
  document.querySelector('.search-icon').addEventListener('click', openSearch);
  document.querySelector('.search-close-button').addEventListener('click', closeSearch);
  clearButton.addEventListener('click', resetSearch);
  input.addEventListener('input', updateResults);

  // Click on the dimmed area around the popup
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeSearch();
  });

  results.addEventListener('click', (event) => {
    const item = event.target.closest('li');
    if (!item) return;

    if (item.classList.contains('search-suggestion')) {
      input.value = item.textContent;
      updateResults();
    } else if (item.dataset.section) {
      closeSearch();
      navigateToSection(item.dataset.url, item.dataset.section);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSearch();
  });
}
