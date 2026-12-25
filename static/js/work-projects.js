/* The work projects page: a chart of when each project was, and a list to read about them.
   Both are made from the entries in the HTML. The entries themselves become the rows of the list,
   so that links to them keep working. */

import { createElement } from './create-element.js';
import { yearOf } from './dates.js';
import { readWorkProjects } from './project-details.js';
import { scrollPageTo } from './smooth-scroll.js';
import { createChart } from './work-projects-chart.js';
import { onFilter } from './year-filter.js';

// In static/images/company-logos/. A company without a logo gets its first letter
const COMPANY_LOGOS = {
  'Potentiam Ltd': 'potentiam-2.webp',
  'Wipro Ltd': 'wipro.webp'
};

const ARROW = `
  <svg class="project-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6"/>
  </svg>`;

/* ---------- Opening and closing a project ---------- */

function setOpen(section, isOpen) {
  section.querySelector('.project-button').setAttribute('aria-expanded', isOpen);
  section.querySelector('.project-fold').classList.toggle('open', isOpen);
}

const isOpen = (section) => section.querySelector('.project-button').getAttribute('aria-expanded') === 'true';

/** Opens the project in this section. Does nothing if there is none to open.
    "instantly" skips the animation, for arriving at a project from somewhere else. */
export function expandProject(section, { instantly = false } = {}) {
  const fold = section.querySelector('.project-fold');
  if (!fold) return;

  if (instantly) fold.style.transition = 'none';
  setOpen(section, true);
  if (instantly) {
    fold.getBoundingClientRect(); // makes the browser apply it before transitions return
    fold.style.transition = '';
  }
}

/* ---------- Building the page ---------- */

function createLogo({ company }) {
  const frame = createElement('span', 'logo-container');
  if (!COMPANY_LOGOS[company]) {
    frame.textContent = company.charAt(0);
    return frame;
  }
  const logo = createElement('img');
  logo.src = `/static/images/company-logos/${COMPANY_LOGOS[company]}`;
  logo.alt = company;
  frame.append(logo);
  return frame;
}

/** Name, dates, status and category */
function createSummary({ name, dates, from, status, maintenance, category }) {
  const summary = createElement('span', 'project-summary');
  const details = createElement('span', 'project-dates');
  if (status === 'ongoing') details.append(`${from} - `, createElement('span', 'project-ongoing', 'Present'));
  else details.append(dates);
  if (status === 'maintained') details.append(' · ', createElement('span', 'project-maintained', 'Maintained'));
  else if (maintenance) details.append(` · Maintained until ${maintenance.to}`);
  details.append(` · ${category}`);
  summary.append(createElement('span', 'project-name', name), details);
  return summary;
}

/** Turns the entry in the HTML into a row that opens */
function makeRow(project) {
  const { section, text } = project;
  const titleLink = section.querySelector('h3 a');

  const button = createElement('button', 'project-button');
  button.type = 'button';
  button.innerHTML = ARROW;
  button.prepend(createLogo(project), createSummary(project));
  button.setAttribute('aria-controls', `${section.id}-text`);
  button.addEventListener('click', () => setOpen(section, !isOpen(section)));

  const title = createElement('h3');
  title.append(button);

  const fold = createElement('div', 'project-fold');
  const content = createElement('div', 'project-text');
  fold.id = `${section.id}-text`;
  content.append(createElement('p', '', text));
  if (titleLink) { // a link cannot be inside a button
    const line = createElement('p');
    line.append(titleLink);
    content.append(line);
  }
  fold.append(content);

  section.classList.add('project-row');
  section.querySelector('.work-project').replaceChildren(title, fold);
  setOpen(section, false);
}

/** The rows under a heading for each year, the newest first */
function createList(projects) {
  const list = createElement('div', 'project-list');
  const years = [...new Set(projects.map(({ start }) => yearOf(start)))];

  years.forEach((year) => {
    const rows = createElement('div', 'work-projects');
    rows.append(...projects.filter(({ start }) => yearOf(start) === year).map(({ section }) => section));
    list.append(createElement('h3', 'project-year', String(year)), rows);
  });
  return list;
}

function buildPage(page) {
  const projects = readWorkProjects(document);
  projects.forEach(makeRow);

  const chart = createChart(projects, {
    createDetails: (project) => [createLogo(project), createSummary(project), createElement('p', '', project.text)],
    onPoint: pointAt,
    onChoose({ section }) {
      expandProject(section);
      const { top, height } = section.getBoundingClientRect();
      scrollPageTo(window.scrollY + top - (window.innerHeight - height) / 2); // to the middle of the window
    }
  });

  /** Lights up a project in both the chart and the list. Without a project: none */
  function pointAt(project) {
    chart.highlight(project);
    projects.forEach((other) => other.section.classList.toggle('is-lit', other === project));
  }

  projects.forEach((project) => {
    project.section.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') pointAt(project);
    });
    project.section.addEventListener('pointerleave', () => pointAt());
  });

  onFilter(() => chart.showOnly(projects.filter(({ section }) => !section.matches('.year-filter-hidden'))));

  const list = createList(projects);
  page.querySelectorAll(':scope > h4, :scope > .work-projects').forEach((element) => element.remove()); // empty by now
  page.append(chart.element, list);
  chart.showNewest('instant');
  expandProject(projects[0].section, { instantly: true });
}

if (window.location.pathname.includes('/work-projects/')) buildPage(document.getElementById('work-projects'));
