/* Time worked at each company, shown beside its name.
   Works on any element with data-start-date="Sep 2023" and, if the job has ended,
   data-end-date="Jul 2024". */

const MONTHS = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Sept: 8, Oct: 9, Nov: 10, Dec: 11
};

function parseDate(text) {
  const [month, year] = text.split(' ');
  return new Date(parseInt(year), MONTHS[month], 1);
}

/** Every job on the page, with its length in months (up to today if it is ongoing) */
export function getJobs() {
  return [...document.querySelectorAll('[data-start-date]')].map((element) => {
    const { startDate, endDate } = element.dataset;
    const start = parseDate(startDate);
    const end = endDate ? parseDate(endDate) : new Date();
    const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
    return { element, months, isCurrent: !endDate };
  });
}

function formatDuration(totalMonths) {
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
