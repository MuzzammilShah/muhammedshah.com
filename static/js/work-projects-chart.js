/* The chart on the work projects page. The categories are on the left. Beside them, time runs from
   left to right, and a bar is exactly as long as the project was. Once the years no longer fit,
   they scroll sideways and the categories stay.
   Screen readers and the keyboard skip it: the list below has the same information. */

import { createElement } from './create-element.js';
import { THIS_MONTH, yearOf } from './dates.js';
import { keepSwipeInside } from './keep-swipe-inside.js';

const SCROLLBAR_STAYS_MS = 800; // after the last movement

/** Puts projects on as few lines as possible, without two of them touching. Gives each its line */
function spreadOverLines(projects) {
  const lineEnds = [];
  return [...projects].reverse().map((project) => { // the oldest first
    let line = lineEnds.findIndex((end) => end < project.start);
    if (line === -1) line = lineEnds.length;
    lineEnds[line] = project.end;
    return { project, line };
  });
}

/** createDetails(project) gives the elements for the card beside a bar, onPoint(project) runs when the
    mouse is on a bar (without a project: when it leaves), and onChoose(project) on a click or tap */
export function createChart(projects, { createDetails, onPoint, onChoose }) {
  const chart = createElement('div', 'project-chart');
  const names = createElement('div', 'chart-categories');
  const scroller = createElement('div', 'chart-scroller');
  const timeline = createElement('div', 'chart-timeline');
  const card = createElement('div', 'chart-card');
  const bars = new Map();
  let shown = projects;
  chart.setAttribute('aria-hidden', 'true');

  const firstMonth = Math.min(...projects.map(({ start }) => start)) - 1;
  const lastMonth = THIS_MONTH + 1;
  timeline.style.setProperty('--month-count', lastMonth - firstMonth);
  const place = (month) => ((month - firstMonth) / (lastMonth - firstMonth)) * 100;

  function createYearLines() {
    const lines = createElement('div', 'chart-years');
    for (let year = yearOf(firstMonth); year * 12 < lastMonth; year++) {
      const line = createElement('span', '', String(year));
      line.style.left = `${place(Math.max(year * 12, firstMonth))}%`;
      lines.append(line);
    }
    return lines;
  }

  /** Under the part of the bar that can be seen, and never past the edges of the chart */
  function openCard(project, bar) {
    card.replaceChildren(...createDetails(project));
    card.classList.add('open');

    const chartBox = chart.getBoundingClientRect();
    const visibleBox = scroller.getBoundingClientRect();
    const barBox = bar.getBoundingClientRect();
    const middle = (Math.max(barBox.left, visibleBox.left) + Math.min(barBox.right, visibleBox.right)) / 2;
    const left = middle - chartBox.left - card.offsetWidth / 2;
    card.style.left = `${Math.min(Math.max(left, 0), chartBox.width - card.offsetWidth)}px`;
    card.style.top = `${barBox.bottom - chartBox.top + 8}px`;
  }

  function createBar({ project, line }) {
    const bar = createElement('div', 'chart-bar');
    const left = place(project.start);
    bar.classList.toggle('is-ongoing', project.isOngoing);
    bar.classList.toggle('is-maintained', project.isMaintained);
    bar.style.left = `${left}%`;
    bar.style.width = `calc(${place(project.end + 1) - left}% - 2px)`;
    bar.style.setProperty('--line', line);

    // Only a mouse can point without choosing. After a tap, the card would stay
    bar.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !shown.includes(project)) return;
      onPoint(project);
      openCard(project, bar);
    });
    bar.addEventListener('pointerleave', () => {
      onPoint();
      card.classList.remove('open');
    });
    bar.addEventListener('click', () => {
      if (!shown.includes(project)) return;
      card.classList.remove('open');
      onChoose(project);
    });

    bars.set(project, bar);
    return bar;
  }

  /** The name goes on the left and the bars in the timeline. Both are as high as the bars need */
  function addGroup(category, group) {
    const placed = spreadOverLines(group);
    const name = createElement('div', 'chart-category', category);
    const area = createElement('div', 'chart-bars');
    const lineCount = Math.max(...placed.map(({ line }) => line)) + 1;
    [name, area].forEach((element) => element.style.setProperty('--line-count', lineCount));
    area.append(...placed.map(createBar));
    names.append(name);
    timeline.append(area);
  }

  /** Fades every bar but this one. Without a project: only those that the filters leave out */
  function highlight(project) {
    bars.forEach((bar, other) => {
      bar.classList.toggle('is-faded', project ? other !== project : !shown.includes(other));
    });
  }

  /** Scrolls sideways to the newest project that the filters leave */
  function showNewest(behavior) {
    const newestEnd = Math.max(...shown.map(({ end }) => end)) + 1;
    scroller.scrollTo({ left: (place(newestEnd) / 100) * timeline.offsetWidth - scroller.clientWidth, behavior });
  }

  /* ---------- Scrolling sideways ---------- */

  let hideScrollbar;
  scroller.addEventListener('scroll', () => {
    card.classList.remove('open');
    scroller.classList.add('is-scrolling');
    clearTimeout(hideScrollbar);
    hideScrollbar = setTimeout(() => scroller.classList.remove('is-scrolling'), SCROLLBAR_STAYS_MS);
  }, { passive: true });

  scroller.tabIndex = -1; // browsers let the Tab key stop at anything that scrolls
  scroller.setAttribute('data-lenis-prevent-horizontal', '');
  keepSwipeInside(scroller);

  /* ---------- Putting it together ---------- */

  // In the order of the page, not of the dates
  const inPageOrder = [...projects].sort((a, b) => (
    a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  ));
  const categories = new Set(inPageOrder.map(({ category }) => category));
  timeline.append(createYearLines());
  categories.forEach((category) => addGroup(category, projects.filter((project) => project.category === category)));
  scroller.append(timeline);
  chart.append(names, scroller, card);

  return {
    element: chart,
    highlight,
    showNewest,
    showOnly(projectsToShow) {
      shown = projectsToShow;
      chart.hidden = !shown.length;
      highlight();
      if (shown.length) showNewest(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    }
  };
}
