/* Homepage stats bar: works out each number, then counts up to it.
   Project and certification totals come from counting the entries on their own pages. */

import { getJobs } from './durations.js';

const COUNT_UP_MS = 1200;

async function countOnPage(url, selector) {
  try {
    const response = await fetch(url);
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    return doc.querySelectorAll(selector).length;
  } catch {
    return 0;
  }
}

function yearsOfExperience() {
  const months = getJobs().reduce((total, job) => total + job.months, 0);
  return Math.round((months / 12) * 10) / 10;
}

function setTarget(id, value, isDecimal = false) {
  const el = document.querySelector(`#${id} .stat-number`);
  if (!el) return;
  el.dataset.target = value;
  if (isDecimal) el.dataset.decimal = 'true';
}

function countUp(el) {
  const target = parseFloat(el.dataset.target);
  const isDecimal = el.dataset.decimal === 'true';
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / COUNT_UP_MS, 1);
    const current = (1 - Math.pow(1 - progress, 3)) * target; // slows down towards the end

    if (progress < 1) {
      el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
      requestAnimationFrame(step);
    } else {
      el.textContent = isDecimal ? target.toFixed(1) : target;
    }
  }
  requestAnimationFrame(step);
}

let started = false;

async function startStatsBar() {
  if (started || !document.getElementById('stats-bar')) return;
  started = true;

  const [workProjects, personalProjects, certifications] = await Promise.all([
    countOnPage('/work-projects/', '.work-project'),
    countOnPage('/personal-projects/', '.project'),
    countOnPage('/certifications/', '.certification')
  ]);

  setTarget('stat-experience', yearsOfExperience(), true);
  setTarget('stat-work-projects', workProjects);
  setTarget('stat-personal-projects', personalProjects);
  setTarget('stat-certifications', certifications);

  document.querySelectorAll('.stat-number[data-target]').forEach(countUp);
}

// Start when the loading screen is gone, or after 2.8 seconds at the latest
window.addEventListener('statsbar:ready', startStatsBar);
setTimeout(startStatsBar, 2800);
