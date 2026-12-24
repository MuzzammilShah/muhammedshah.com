/* Arriving at a section, from a search result or a link such as /work-projects/#work-projects-9.
   Makes sure the section can be seen, scrolls to it and tints the words that were searched for. */

import { postsShown } from './latest-posts.js';
import { projectsShown } from './latest-work-projects.js';
import { pageVisible } from './loading-screen.js';
import { findWords } from './search-index.js';
import { revealInTab } from './skills-tabs.js';
import { scrollPageTo } from './smooth-scroll.js';
import { expandProject } from './work-projects.js';
import { revealEntry } from './year-filter.js';

const SEARCHED_WORDS_KEY = 'searchedWords'; // carries the words over to the next page

/* ---------- Tint ---------- */

function createRange(node, start, end) {
  const range = new Range();
  range.setStart(node, start);
  range.setEnd(node, end);
  return range;
}

/** The searched words inside a section. Without any, its title */
function findMatches(section, words) {
  const ranges = [];
  const textNodes = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);

  while (textNodes.nextNode()) {
    const node = textNodes.currentNode;
    findWords(node.data, words).forEach(({ start, end }) => ranges.push(createRange(node, start, end)));
  }

  const title = section.querySelector('.project-name') ?? section.querySelector('h3, .skill-label');
  if (!ranges.length && title) ranges.push(createRange(title, 0, title.childNodes.length));
  return ranges;
}

function tint(section, ranges) {
  if (!window.CSS?.highlights) return; // older browsers

  document.querySelector('.has-search-match')?.classList.remove('has-search-match');
  CSS.highlights.set('search-match', new Highlight(...ranges));
  section.getBoundingClientRect(); // lets the animation start again on the same section
  section.classList.add('has-search-match');
}

document.addEventListener('animationend', (event) => {
  if (event.animationName === 'matchTint') event.target.classList.remove('has-search-match');
});

/* ---------- Arriving ---------- */

async function arriveAt(section, words = [], { instantly = true } = {}) {
  revealEntry(section);
  revealInTab(section);
  expandProject(section, { instantly: true });

  // Go to the top of the section, or to the first match if that is too far down to be seen
  const matches = findMatches(section, words);
  const sectionTop = section.getBoundingClientRect().top;
  const matchTop = matches[0]?.getBoundingClientRect().top ?? sectionTop;

  const isFarDown = matchTop - sectionTop > window.innerHeight * 0.6;
  const spaceForHeader = parseFloat(getComputedStyle(section).scrollMarginTop);

  scrollPageTo(
    window.scrollY + (isFarDown ? matchTop - window.innerHeight * 0.3 : sectionTop - spaceForHeader),
    { instantly }
  );

  await pageVisible;
  tint(section, matches);
}

/** Goes to an address such as /work-projects/#work-projects-9 and tints these words there */
export function navigateToSection(address, words) {
  const { pathname, hash } = new URL(address, window.location.href);

  if (window.location.pathname !== pathname) {
    sessionStorage.setItem(SEARCHED_WORDS_KEY, JSON.stringify(words));
    window.location.href = address;
    return;
  }

  const section = document.getElementById(hash.substring(1));
  if (section) arriveAt(section, words, { instantly: false });
}

const sectionInUrl = () => document.getElementById(window.location.hash.substring(1));

window.addEventListener('load', async () => {
  const words = JSON.parse(sessionStorage.getItem(SEARCHED_WORDS_KEY) ?? '[]');
  sessionStorage.removeItem(SEARCHED_WORDS_KEY);

  const section = sectionInUrl();
  if (!section) return;

  await Promise.all([postsShown, projectsShown]); // or they would push the section down after arriving at it

  // Safari jumps to the section by itself just after "load", so go after that
  requestAnimationFrame(() => setTimeout(() => arriveAt(section, words)));
});

window.addEventListener('hashchange', () => {
  const section = sectionInUrl();
  if (section) arriveAt(section);
});
