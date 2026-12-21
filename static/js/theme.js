/* Light and dark theme. Dark mode is the class "dark-theme" on <html>. The choice is kept in
   localStorage, and layout.js applies it before the page is drawn. */

import { sidebarConfig } from './sidebar.js';

const root = document.documentElement;

function applyTheme(isDark) {
  const { light, dark } = sidebarConfig.footerImage;

  root.classList.toggle('dark-theme', isDark);
  document.getElementById('footer-image').src = isDark ? dark : light;
}

applyTheme(root.classList.contains('dark-theme'));

document.querySelector('.theme-toggle').addEventListener('click', () => {
  const isDark = !root.classList.contains('dark-theme');
  applyTheme(isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});
