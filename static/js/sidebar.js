/* Sidebar menu.
   To add, remove or reorder menu items, edit menuItems below. The current page
   is highlighted automatically.

   The sidebar is a "popover", which puts it above the page and closes it on Escape. */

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

function isActivePage(itemPath) {
  return window.location.pathname.replace(/index\.html$/, '') === itemPath;
}

const items = sidebarConfig.menuItems
  .map(({ name, path }) => `<li><a href="${path}"${isActivePage(path) ? ' class="active" aria-current="page"' : ''}>${name}</a></li>`)
  .join('');

// theme.js sets the image to match the theme
document.querySelector('.sidebar-panel').innerHTML = `
  <ul>${items}</ul>
  <div class="sidebar-footer">
    <div class="footer-image">
      <img alt="${sidebarConfig.footerImage.alt}" id="footer-image">
    </div>
  </div>`;

// The button is inside the popover, so do not link the two with the "popovertarget" attribute:
// in Chrome the Tab key would then never leave the button.
const sidebar = document.getElementById('sidebar');
const menuButton = sidebar.querySelector('.menu-icon');

menuButton.addEventListener('click', () => sidebar.togglePopover());
sidebar.addEventListener('click', (event) => {
  if (event.target === sidebar) sidebar.hidePopover(); // the dimmed page around the panel
});
sidebar.addEventListener('toggle', (event) => {
  menuButton.setAttribute('aria-expanded', event.newState === 'open');
});
