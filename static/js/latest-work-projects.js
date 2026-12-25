/* Work Projects on the homepage: the latest ones, read from the Work Projects page.
   A new project only has to be added there. */

import { createElement } from './create-element.js';
import { readWorkProjects } from './project-details.js';
import { readPage } from './read-page.js';

const HOW_MANY = 4;

function createTeaser({ id, name, text }) {
  const teaser = createElement('div', 'work-project');
  const title = createElement('h3');
  const link = createElement('a', '', `${name} →`);
  link.href = `/work-projects/#${id}`;
  title.append(link);
  teaser.append(title, createElement('p', '', text));
  return teaser;
}

async function showLatestProjects(container) {
  try {
    const projects = readWorkProjects(await readPage('/work-projects/'));
    if (!projects.length) throw new Error('There are no projects');
    container.append(...projects.slice(0, HOW_MANY).map(createTeaser));
  } catch (error) {
    console.error('The latest work projects could not be shown:', error);
    container.closest('section').hidden = true; // better than an empty section
  }
}

const container = document.getElementById('latest-work-projects');

/** Resolves once the projects are on the page. On other pages, straight away */
export const projectsShown = container ? showLatestProjects(container) : Promise.resolve();
