/* Light and dark theme. The choice is remembered in localStorage. */

import { sidebarConfig } from './sidebar.js';

function applyTheme(isDark) {
  const { light, dark } = sidebarConfig.footerImage;

  document.body.classList.toggle('dark-theme', isDark);
  document.querySelector('.sun-icon').style.display = isDark ? 'none' : 'block';
  document.querySelector('.moon-icon').style.display = isDark ? 'block' : 'none';
  document.getElementById('footer-image').src = isDark ? dark : light;
}

applyTheme(localStorage.getItem('theme') === 'dark');

document.querySelector('.theme-toggle').addEventListener('click', () => {
  const isDark = !document.body.classList.contains('dark-theme');
  applyTheme(isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});
