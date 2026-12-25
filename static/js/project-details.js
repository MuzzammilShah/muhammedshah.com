/* Reads what is written in the entries on the project pages */

import { THIS_MONTH, toMonth } from './dates.js';
import { cleanText } from './read-page.js';

/** What comes after a label: getLine(entry, 'Company:') gives "Potentiam Ltd" */
export function getLine(entry, label) {
  const line = [...entry.querySelectorAll('p')].map(cleanText).find((text) => text.startsWith(label));
  return line?.slice(label.length).trim() ?? '';
}

/** "Jan 2026 - Present" as its two dates, and as months to calculate with. Nothing if there is no text */
function readPeriod(text) {
  if (!text) return null;
  const [from, to = from] = text.split(' - ');
  return {
    from,
    to,
    start: toMonth(from),
    end: Math.min(toMonth(to), THIS_MONTH),
    isOngoing: /present/i.test(to)
  };
}

/** "ongoing": still being built. "maintained": built, and still looked after. "finished": neither */
function getStatus(period, maintenance) {
  if (period.isOngoing) return 'ongoing';
  return maintenance?.isOngoing ? 'maintained' : 'finished';
}

function readWorkProject(section) {
  const dates = getLine(section, 'Timeline:');
  const period = readPeriod(dates);
  const maintenance = readPeriod(getLine(section, 'Maintained:'));
  return {
    section,
    id: section.id,
    name: cleanText(section.querySelector('h3')),
    company: getLine(section, 'Company:'),
    category: section.dataset.name,
    text: cleanText(section.querySelector('p:last-of-type')),
    dates,
    from: period.from,
    start: period.start,
    end: period.end,
    maintenance,
    status: getStatus(period, maintenance)
  };
}

/** Every work project on the page, newest first */
export function readWorkProjects(page) {
  return [...page.querySelectorAll('.searchable-section:has(.work-project)')]
    .map(readWorkProject)
    .sort((a, b) => b.start - a.start || b.end - a.end);
}
