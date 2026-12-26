/* Time worked at each company, shown beside its name.
   Works on any element with data-start-date="Sep 2023" and, if the job has ended,
   data-end-date="Jul 2024". */

import { THIS_MONTH, toMonth } from './dates.js';

/** Every job on the page, with its length in months (up to today if it is ongoing) */
export function getJobs() {
  return [...document.querySelectorAll('[data-start-date]')].map((element) => {
    const { startDate, endDate } = element.dataset;
    const months = (endDate ? toMonth(endDate) : THIS_MONTH) - toMonth(startDate);
    return { element, months, isCurrent: !endDate };
  });
}

/** Months worked at all companies together */
export const getTotalMonths = () => getJobs().reduce((total, job) => total + job.months, 0);

/** 43 as "3 yrs 7 mo" */
export function formatDuration(totalMonths) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months > 0 || years === 0) parts.push(`${months} mo`);
  return parts.join(' ');
}

getJobs().forEach(({ element, months, isCurrent }) => {
  const label = document.createElement('span');
  label.className = 'duration-text';
  label.textContent = `ㆍ${formatDuration(months)}`;
  element.appendChild(label);

  if (isCurrent) (element.closest('.timeline-item') || element.parentNode).classList.add('active-position');
});
