/* Sidebar menu.
   To add, remove or reorder menu items, edit menuItems below. The current page
   is highlighted automatically. */

export const sidebarConfig = {
  menuItems: [
    { name: 'Overview', path: '/' },
    { name: 'My Space', path: '/my-space/' },
    { name: 'Work Experience', path: '/work-experience/' },
    { name: 'Work Projects', path: '/work-projects/' },
    { name: 'Certifications', path: '/certifications/' },
    { name: 'Personal Projects', path: '/personal-projects/' },
    { name: 'Education', path: '/education/' }
  ],
  footerImage: {
    light: '/static/images/sidebar-1.png',
    dark: '/static/images/sidebar-2.png',
    alt: 'mms.'
  }
};

const sidebar = document.getElementById('sidebar');
const menuIcon = document.querySelector('.menu-icon');

function isActivePage(itemPath) {
  const currentPath = window.location.pathname;
  if (itemPath === '/') return currentPath === '/' || currentPath === '/index.html';
  return currentPath.startsWith(itemPath);
}

function renderSidebar() {
  const items = sidebarConfig.menuItems
    .map(({ name, path }) => `<li><a href="${path}"${isActivePage(path) ? ' class="active"' : ''}>${name}</a></li>`)
    .join('');

  // theme.js sets the image to match the theme
  sidebar.innerHTML = `
    <ul>${items}</ul>
    <div class="sidebar-footer">
      <div class="footer-image">
        <img alt="${sidebarConfig.footerImage.alt}" id="footer-image">
      </div>
    </div>`;
}

function openSidebar() {
  sidebar.style.visibility = 'visible';
  sidebar.classList.add('open');
  document.addEventListener('click', closeOnClickOutside);
}

export function closeSidebar() {
  sidebar.classList.remove('open');
  document.removeEventListener('click', closeOnClickOutside);

  // Hide it once it has slid out of view
  setTimeout(() => {
    sidebar.style.visibility = 'hidden';
  }, 400);
}

function closeOnClickOutside(event) {
  if (!sidebar.contains(event.target) && !menuIcon.contains(event.target)) closeSidebar();
}

renderSidebar();
sidebar.style.visibility = 'hidden';

menuIcon.addEventListener('click', () => {
  if (sidebar.classList.contains('open')) closeSidebar();
  else openSidebar();
});
