/* Jumping to a section, from a search result or a link such as /work-projects/#work-projects-9 */

import { closeSidebar } from './sidebar.js';
import { expandProject } from './work-projects.js';
import { revealEntry } from './year-filter.js';

const HIGHLIGHT_KEY = 'highlightSectionId'; // carries the target over to the next page

function highlightSection(section) {
  document.querySelectorAll('.highlighted-section').forEach((el) => el.classList.remove('highlighted-section'));
  section.classList.add('highlighted-section');
  setTimeout(() => section.classList.remove('highlighted-section'), 2000);
}

function scrollToSection(section) {
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  highlightSection(section);
}

export function navigateToSection(url, id) {
  closeSidebar();

  // Give the sidebar time to slide away first
  setTimeout(() => {
    if (window.location.pathname !== url) {
      sessionStorage.setItem(HIGHLIGHT_KEY, id);
      window.location.href = `${url}#${id}`;
      return;
    }

    const section = document.getElementById(id);
    if (!section) return;
    revealEntry(section);
    expandProject(section);
    scrollToSection(section);
  }, 400);
}

const sectionInUrl = () => document.getElementById(window.location.hash.substring(1));

window.addEventListener('load', () => {
  const idFromSearch = sessionStorage.getItem(HIGHLIGHT_KEY);
  sessionStorage.removeItem(HIGHLIGHT_KEY);

  if (idFromSearch) {
    const section = document.getElementById(idFromSearch);
    if (section) scrollToSection(section);
  } else {
    const section = sectionInUrl(); // the browser has already scrolled to it
    if (section) highlightSection(section);
  }
});

window.addEventListener('hashchange', () => {
  const section = sectionInUrl();
  if (section) highlightSection(section);
});

// Open the linked work project, once the page has settled
const linkedSection = sectionInUrl();
if (linkedSection) setTimeout(() => expandProject(linkedSection), 600);
