/* "Read more" / "Read less" on the work projects page.
   Everything after a project's "Timeline:" line is folded away. */

const buttonLabel = (text, arrowClass) =>
  `${text} <svg class="${arrowClass}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"></path></svg>`;

const READ_MORE = buttonLabel('Read more', 'arrow');
const READ_LESS = buttonLabel('Read less', 'arrow up');

/** Opens the project inside a section. Does nothing if there is none to open.
    "instantly" skips the animation, for arriving at a project from somewhere else. */
export function expandProject(section, { instantly = false } = {}) {
  const content = section.querySelector('.project-expandable-content');
  const button = section.querySelector('.read-more-button');
  if (!content || !button) return;

  button.innerHTML = READ_LESS;

  if (instantly) {
    content.style.transition = 'none';
    content.classList.add('expanded');
    content.getBoundingClientRect(); // makes the browser apply it before transitions return
    content.style.transition = '';
  } else {
    setTimeout(() => content.classList.add('expanded'), 50); // lets the arrow start turning first
  }
}

function collapseProject(project, content, button) {
  button.innerHTML = READ_MORE;
  content.classList.remove('expanded');

  // Return to the top of the project once it has folded
  setTimeout(() => {
    project.closest('.searchable-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 600);
}

function makeExpandable(project) {
  const timeline = [...project.querySelectorAll('p')].find((p) => p.textContent.includes('Timeline:'));
  if (!timeline) return;

  const content = document.createElement('div');
  content.className = 'project-expandable-content';
  while (timeline.nextSibling) content.appendChild(timeline.nextSibling);

  const button = document.createElement('button');
  button.className = 'read-more-button';
  button.innerHTML = READ_MORE;
  button.addEventListener('click', () => {
    if (content.classList.contains('expanded')) collapseProject(project, content, button);
    else expandProject(project);
  });

  timeline.after(button, content);
}

if (window.location.pathname.includes('/work-projects/')) {
  document.querySelectorAll('.work-project').forEach(makeExpandable);
}
