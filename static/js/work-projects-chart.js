/* The chart on the work projects page. Each category is a lane, with its name on the left. Beside it,
   time runs from left to right up to today, and a bar is exactly as long as the project was. The time
   that a project was maintained afterwards is a dotted line behind its bar. Once the years no longer
   fit, they scroll sideways and the names stay.
   Screen readers and the keyboard skip the bars: the list below has the same information. */

import { createElement } from './create-element.js';
import { THIS_MONTH, yearOf } from './dates.js';
import { keepSwipeInside } from './keep-swipe-inside.js';

const SCROLLBAR_STAYS_MS = 800; // after the last movement
const STATUSES = { ongoing: 'Ongoing', maintained: 'Maintained', finished: 'Finished' };

/** The last month with something to show for this project */
const lastMonthOf = ({ end, maintenance }) => Math.max(end, maintenance?.end ?? end);

/** Puts projects on as few lines as possible, without two of them touching. Gives each its line */
function spreadOverLines(projects) {
  const lineEnds = [];
  return [...projects].reverse().map((project) => { // the oldest first
    let line = lineEnds.findIndex((end) => end < project.start);
    if (line === -1) line = lineEnds.length;
    lineEnds[line] = lastMonthOf(project);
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
  const legend = createElement('div', 'chart-legend');
  const parts = new Map(); // for each project: its bar, and what belongs to it
  let shown = projects;
  let chosenStatus = null;
  [names, scroller, card].forEach((element) => element.setAttribute('aria-hidden', 'true'));

  const firstMonth = Math.min(...projects.map(({ start }) => start)) - 1;
  const lastMonth = THIS_MONTH + 3; // some room after today
  timeline.style.setProperty('--month-count', lastMonth - firstMonth);
  const place = (month) => ((month - firstMonth) / (lastMonth - firstMonth)) * 100;
  const today = THIS_MONTH + 1; // the end of this month, where ongoing bars end

  function createYearLines() {
    const lines = createElement('div', 'chart-years');
    for (let year = yearOf(firstMonth); year * 12 <= THIS_MONTH; year++) {
      const line = createElement('span', '', String(year));
      line.style.left = `${place(Math.max(year * 12, firstMonth))}%`;
      lines.append(line);
    }
    return lines;
  }

  function createTodayLine() {
    const line = createElement('div', 'chart-today');
    line.style.left = `${place(today)}%`;
    line.append(createElement('span', '', 'Today'));
    return line;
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

  /** From the start of one month to the start of another. Leads to its project */
  function createPart(className, project, from, to) {
    const part = createElement('div', `${className} is-${project.status}`);
    part.style.left = `${place(from)}%`;
    part.style.width = `${place(to) - place(from)}%`;

    // Only a mouse can point without choosing. After a tap, the card would stay
    part.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !shown.includes(project)) return;
      onPoint(project);
      openCard(project, part);
    });
    part.addEventListener('pointerleave', () => {
      onPoint();
      card.classList.remove('open');
    });
    part.addEventListener('click', () => {
      if (!shown.includes(project)) return;
      card.classList.remove('open');
      onChoose(project);
    });
    return part;
  }

  /** The bar, the dotted line while it was maintained, and a dot on today if either still goes on */
  function createParts({ project, line }) {
    const { start, end, maintenance, status } = project;
    const created = [createPart('chart-bar', project, start, end + 1)];
    if (maintenance) {
      created.push(createPart('chart-maintenance', project, Math.max(maintenance.start, end + 1), maintenance.end + 1));
    }
    if (status !== 'finished') {
      const dot = createElement('div', `chart-dot is-${status}`);
      dot.style.left = `${place(today)}%`;
      created.push(dot);
    }
    created.forEach((part) => part.style.setProperty('--line', line));
    parts.set(project, created);
    return created;
  }

  /** The name goes on the left and the bars in the timeline. Both are as high as the lane */
  function addLane(category, group) {
    const placed = spreadOverLines(group);
    const name = createElement('div', 'chart-category');
    const lane = createElement('div', 'chart-bars');
    const lineCount = Math.max(...placed.map(({ line }) => line)) + 1;
    [name, lane].forEach((element) => element.style.setProperty('--line-count', lineCount));
    name.append(
      createElement('strong', '', category),
      createElement('span', '', `${group.length} ${group.length === 1 ? 'project' : 'projects'}`)
    );
    lane.append(...placed.flatMap(createParts));
    names.append(name);
    timeline.append(lane);
  }

  /** Fades every project but this one. Without a project: those that the filters or the legend leave out */
  function highlight(project, status = chosenStatus) {
    const isLit = (other) => shown.includes(other) && (!status || other.status === status);
    parts.forEach((elements, other) => elements.forEach((element) => {
      element.classList.toggle('is-faded', project ? other !== project : !isLit(other));
    }));
  }

  /** Scrolls sideways to the newest project that the filters leave */
  function showNewest(behavior) {
    const newestEnd = Math.max(...shown.map(({ end }) => end)) + 3; // with the same room after it
    scroller.scrollTo({ left: (place(newestEnd) / 100) * timeline.offsetWidth - scroller.clientWidth, behavior });
  }

  /* ---------- Legend ---------- */

  /** What the colours mean. Each lights up its projects: while the mouse is on it, or after a click */
  function createLegendButton(status) {
    const button = createElement('button', `is-${status}`, STATUSES[status]);
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.append(' ', createElement('span'));
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') highlight(null, status);
    });
    button.addEventListener('pointerleave', () => highlight());
    button.addEventListener('click', () => {
      chosenStatus = chosenStatus === status ? null : status;
      legendButtons.forEach((other) => other.setAttribute('aria-pressed', other === button && chosenStatus === status));
      highlight();
    });
    return button;
  }
  const legendButtons = Object.keys(STATUSES).map(createLegendButton);
  legend.append(...legendButtons);

  function countInLegend() {
    Object.keys(STATUSES).forEach((status, i) => {
      legendButtons[i].querySelector('span').textContent = shown.filter((project) => project.status === status).length;
    });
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
  timeline.append(createYearLines(), createTodayLine());
  categories.forEach((category) => addLane(category, projects.filter((project) => project.category === category)));
  scroller.append(timeline);
  chart.append(names, scroller, legend, card);
  countInLegend();

  return {
    element: chart,
    highlight,
    showNewest,
    showOnly(projectsToShow) {
      shown = projectsToShow;
      chart.hidden = !shown.length;
      countInLegend();
      highlight();
      if (shown.length) showNewest(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    }
  };
}
