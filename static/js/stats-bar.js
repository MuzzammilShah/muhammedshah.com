/* Homepage stats bar: works out each number, then counts up to it.
   Project and certification totals come from counting the entries on their own pages. */

import { createElement } from './create-element.js';
import { formatDuration, getTotalMonths } from './durations.js';
import { readPage } from './read-page.js';

const COUNT_UP_MS = 1200;

async function countOnPage(url, selector) {
  try {
    return (await readPage(url)).querySelectorAll(selector).length;
  } catch {
    return 0;
  }
}

function showNumber(element, number) {
  element.textContent = number;
}

/** "3 yrs 7 mo", with the words smaller than the numbers */
function showDuration(element, months) {
  const parts = formatDuration(months).split(/\b(?=[a-z])|(?= )/).map((part) => (
    /[a-z]/.test(part) ? createElement('span', 'stat-unit', part) : part
  ));
  element.replaceChildren(...parts);
}

function countUp(id, target, show = showNumber) {
  const element = document.querySelector(`#${id} .stat-number`);
  if (!element) return;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / COUNT_UP_MS, 1);
    show(element, Math.floor((1 - Math.pow(1 - progress, 3)) * target)); // slows down towards the end
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/** Called by loading-screen.js once the page is visible */
export async function startStatsBar() {
  const [workProjects, personalProjects, certifications] = await Promise.all([
    countOnPage('/work-projects/', '.work-project'),
    countOnPage('/personal-projects/', '.project'),
    countOnPage('/certifications/', '.certification')
  ]);

  countUp('stat-experience', getTotalMonths(), showDuration);
  countUp('stat-work-projects', workProjects);
  countUp('stat-personal-projects', personalProjects);
  countUp('stat-certifications', certifications);
}
