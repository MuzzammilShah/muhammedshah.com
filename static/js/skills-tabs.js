/* Skills section: switch between the tabs */

const buttons = document.querySelectorAll('.tab-button');
const panels = document.querySelectorAll('.tab-content');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    buttons.forEach((other) => other.classList.toggle('active', other === button));
    panels.forEach((panel) => {
      panel.style.display = panel.dataset.tabContent === button.dataset.tab ? 'block' : 'none';
    });
  });
});
