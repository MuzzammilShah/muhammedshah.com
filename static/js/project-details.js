/* Reads what is written in the entries on the project pages */

import { THIS_MONTH, toMonth } from './dates.js';
import { cleanText } from './read-page.js';

/** What comes after a label: getLine(entry, 'Company:') gives "Potentiam Ltd" */
export function getLine(entry, label) {
  const line = [...entry.querySelectorAll('p')].map(cleanText).find((text) => text.startsWith(label));
  return line?.slice(label.length).trim() ?? '';
}

function readWorkProject(section) {
  const dates = getLine(section, 'Timeline:');
  const [from, to = from] = dates.split(' - ');
  return {
    section,
    id: section.id,
    name: cleanText(section.querySelector('h3')),
    company: getLine(section, 'Company:'),
    category: section.dataset.name,
    text: cleanText(section.querySelector('p:last-of-type')),
    dates,
    from,
    start: toMonth(from),
    end: Math.min(toMonth(to), THIS_MONTH),
    isOngoing: /present/i.test(to),
    isMaintained: getLine(section, 'Status:') === 'Maintained' // finished, and still looked after
  };
}

/** Every work project on the page, newest first */
export function readWorkProjects(page) {
  return [...page.querySelectorAll('.searchable-section:has(.work-project)')]
    .map(readWorkProject)
    .sort((a, b) => b.start - a.start || b.end - a.end);
}
