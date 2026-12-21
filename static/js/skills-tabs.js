/* Skills section: switch between the tabs */

const buttons = document.querySelectorAll('.tab-button');
const panels = document.querySelectorAll('.tab-content');

function showTab(name) {
  buttons.forEach((button) => button.classList.toggle('active', button.dataset.tab === name));
  panels.forEach((panel) => {
    panel.style.display = panel.dataset.tabContent === name ? 'block' : 'none';
  });
}

buttons.forEach((button) => button.addEventListener('click', () => showTab(button.dataset.tab)));

/** Switches to the tab that holds this element, if it is in one, so that search can jump to it */
export function revealInTab(element) {
  const panel = element.closest('.tab-content');
  if (panel) showTab(panel.dataset.tabContent);
}
