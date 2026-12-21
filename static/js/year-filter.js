/* Year filter on certifications, work projects and personal projects.
   Any page with <div id="year-filter-container"></div> gets one. Each category on the page is
   an <h4> heading followed by its list of entries. */

const isProjectPage = /\/(personal|work)-projects\//.test(window.location.pathname);
let clearFilter = () => {};

const container = document.getElementById('year-filter-container');
if (container) initYearFilter(container);

/** Years an entry belongs to. Projects only count their "Timeline:" line, and every year in it:
    "Mar 2020 - Jan 2023" is 2020 to 2023, "Aug 2024 - Present" is 2024 up to this year */
function getYears(entry) {
  if (!isProjectPage) return findYears(entry.textContent);

  const timeline = [...entry.querySelectorAll('p')]
    .find((p) => p.querySelector('strong')?.textContent.includes('Timeline:'))?.textContent ?? '';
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

function newestFirst(years) {
  return [...years].sort((a, b) => b - a);
}

function initYearFilter(container) {
  const years = newestFirst(new Set([...document.querySelectorAll('.searchable-section')].flatMap(getYears)));
  if (!years.length) return;

  const selectedYears = new Set();

  /* ---------- Button and dropdown ---------- */

  container.innerHTML = `
    <div class="year-filter-btn">
      <span class="filter-text">Year</span>
      <svg class="filter-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9l6 6 6-6"></path>
      </svg>
    </div>
    <div class="year-filter-dropdown">${years.map((year) => `
      <div class="year-option" data-year="${year}">
        <span class="year-label">${year}</span>
        <span class="year-remove">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </span>
      </div>`).join('')}
    </div>`;

  const button = container.querySelector('.year-filter-btn');
  const buttonText = container.querySelector('.filter-text');
  const dropdown = container.querySelector('.year-filter-dropdown');

  function setOpen(isOpen) {
    dropdown.classList.toggle('open', isOpen);
    button.classList.toggle('active', isOpen);
  }

  function closeOnOutsideEvent(event) {
    if (!container.contains(event.target)) setOpen(false);
  }

  button.addEventListener('click', () => setOpen(!dropdown.classList.contains('open')));
  document.addEventListener('click', closeOnOutsideEvent);
  document.addEventListener('touchstart', closeOnOutsideEvent, { passive: true });
  document.addEventListener('scroll', () => setOpen(false), { passive: true });

  function update() {
    dropdown.querySelectorAll('.year-option').forEach((option) => {
      option.classList.toggle('selected', selectedYears.has(option.dataset.year));
    });
    buttonText.textContent = newestFirst(selectedYears).join(', ') || 'Year';
    button.classList.toggle('has-selection', selectedYears.size > 0);
    applyFilter(selectedYears);
  }

  dropdown.querySelectorAll('.year-option').forEach((option) => {
    option.addEventListener('click', () => {
      const { year } = option.dataset;
      if (selectedYears.has(year)) selectedYears.delete(year);
      else selectedYears.add(year);
      update();
    });
  });

  clearFilter = () => {
    selectedYears.clear();
    update();
  };
}

/** Clears the filter if it is hiding this entry, so that search can jump to it */
export function revealEntry(entry) {
  if (entry.closest('.year-filter-hidden')) clearFilter();
}

/* ---------- Showing and hiding entries ---------- */

function applyFilter(selectedYears) {
  const isFiltering = selectedYears.size > 0;
  let hasAnyMatch = false;

  document.querySelectorAll('.certifications, .work-projects, .projects').forEach((category) => {
    let hasMatch = false;

    category.querySelectorAll('.searchable-section').forEach((entry) => {
      const isMatch = !isFiltering || getYears(entry).some((year) => selectedYears.has(year));
      entry.classList.toggle('year-filter-visible', isMatch);
      entry.classList.toggle('year-filter-hidden', !isMatch);
      if (isMatch) hasMatch = true;
    });

    // Hide the whole category, heading included, when it has nothing for these years
    category.hidden = !hasMatch;
    category.previousElementSibling.hidden = !hasMatch;
    if (hasMatch) hasAnyMatch = true;
  });

  showEmptyMessage(!hasAnyMatch, selectedYears);
}

/** Only a safety net: every year in the dropdown comes from an entry on the page */
function showEmptyMessage(isEmpty, selectedYears) {
  document.querySelector('.year-filter-empty-message')?.remove();
  if (!isEmpty) return;

  const message = document.createElement('p');
  message.className = 'year-filter-empty-message';
  message.textContent = `Nothing to show for ${newestFirst(selectedYears).join(', ')}.`;
  container.after(message);
}
