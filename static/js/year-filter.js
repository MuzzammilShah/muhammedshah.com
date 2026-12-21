/* Year filter on certifications, work projects and personal projects.
   Any page with <div id="year-filter-container"></div> gets one. */

const YEAR_PATTERN = /\b(20\d{2})\b/g;

const container = document.getElementById('year-filter-container');
if (container) initYearFilter(container);

function findYears(text) {
  return text.match(YEAR_PATTERN) || [];
}

/** Years to offer, newest first. Projects only count the years in their "Timeline:" line. */
function getAvailableYears() {
  const isProjectPage = /\/(personal|work)-projects\//.test(window.location.pathname);

  const texts = [...document.querySelectorAll('.searchable-section')].flatMap((section) => {
    if (!isProjectPage) return section.textContent;
    return [...section.querySelectorAll('p')]
      .filter((p) => p.querySelector('strong')?.textContent.includes('Timeline:'))
      .map((p) => p.textContent);
  });

  return newestFirst(new Set(texts.flatMap(findYears)));
}

function newestFirst(years) {
  return [...years].sort((a, b) => b - a);
}

function initYearFilter(container) {
  const years = getAvailableYears();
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

  dropdown.querySelectorAll('.year-option').forEach((option) => {
    option.addEventListener('click', () => {
      const { year } = option.dataset;
      if (selectedYears.has(year)) selectedYears.delete(year);
      else selectedYears.add(year);

      option.classList.toggle('selected', selectedYears.has(year));
      buttonText.textContent = newestFirst(selectedYears).join(', ') || 'Year';
      button.classList.toggle('has-selection', selectedYears.size > 0);
      applyFilter(selectedYears);
    });
  });
}

/* ---------- Showing and hiding entries ---------- */

function applyFilter(selectedYears) {
  const isFiltering = selectedYears.size > 0;

  document.querySelectorAll('.certifications, .work-projects, .projects').forEach((category) => {
    let hasVisibleEntry = false;

    category.querySelectorAll('.searchable-section').forEach((section) => {
      const isVisible = !isFiltering || findYears(section.textContent).some((year) => selectedYears.has(year));
      section.classList.toggle('year-filter-visible', isVisible);
      section.classList.toggle('year-filter-hidden', !isVisible);
      if (isVisible) hasVisibleEntry = true;
    });

    showEmptyMessage(category, isFiltering && !hasVisibleEntry, selectedYears);
  });
}

function showEmptyMessage(category, isEmpty, selectedYears) {
  let message = category.querySelector('.year-filter-empty-message');

  if (isEmpty) {
    if (!message) {
      message = document.createElement('div');
      message.className = 'year-filter-empty-message';
      category.appendChild(message);
    }
    message.textContent = `Oops nothing here for ${newestFirst(selectedYears).join(', ')}!`;
  }
  message?.classList.toggle('visible', isEmpty);
}
