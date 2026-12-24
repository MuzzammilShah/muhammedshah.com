/* The chart on the work projects page. Time runs from left to right, with a group of bars for
   each category. A bar is exactly as long as the project was.
   Screen readers and the keyboard skip it: the list below has the same information. */

import { createElement } from './create-element.js';
import { THIS_MONTH, yearOf } from './dates.js';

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
  const card = createElement('div', 'chart-card');
  const bars = new Map();
  let shown = projects;
  chart.setAttribute('aria-hidden', 'true');

  const firstMonth = Math.min(...projects.map(({ start }) => start)) - 1;
  const lastMonth = THIS_MONTH + 1;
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

  /** Beside the bar, and never past the edges of the chart */
  function openCard(project, bar) {
    card.replaceChildren(...createDetails(project));
    card.classList.add('open');

    const chartBox = chart.getBoundingClientRect();
    const barBox = bar.getBoundingClientRect();
    const left = barBox.left + barBox.width / 2 - chartBox.left - card.offsetWidth / 2;
    card.style.left = `${Math.min(Math.max(left, 0), chartBox.width - card.offsetWidth)}px`;
    card.style.top = `${barBox.bottom - chartBox.top + 8}px`;
  }

  function createBar({ project, line }) {
    const bar = createElement('div', 'chart-bar');
    const left = place(project.start);
    bar.classList.toggle('is-ongoing', project.isOngoing);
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

  function createGroup([category, group]) {
    const placed = spreadOverLines(group);
    const element = createElement('div', 'chart-group');
    const area = createElement('div', 'chart-bars');
    area.style.setProperty('--line-count', Math.max(...placed.map(({ line }) => line)) + 1);
    area.append(...placed.map(createBar));
    element.append(createElement('span', 'chart-category', category), area);
    return element;
  }

  /** Fades every bar but this one. Without a project: only those that the filters leave out */
  function highlight(project) {
    bars.forEach((bar, other) => {
      bar.classList.toggle('is-faded', project ? other !== project : !shown.includes(other));
    });
  }

  // In the order of the page, not of the dates
  const inPageOrder = [...projects].sort((a, b) => (
    a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  ));
  const groups = new Map(inPageOrder.map(({ category }) => [category, projects.filter((p) => p.category === category)]));
  chart.append(createYearLines(), ...[...groups].map(createGroup), card);

  return {
    element: chart,
    highlight,
    showOnly(projectsToShow) {
      shown = projectsToShow;
      chart.hidden = !shown.length;
      highlight();
    }
  };
}
