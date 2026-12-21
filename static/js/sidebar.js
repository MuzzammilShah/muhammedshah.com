/* Sidebar menu.
   To add, remove or reorder menu items, edit menuItems below. The current page
   is highlighted automatically.

   Opening and closing needs no code here: the sidebar is a "popover" (see layout.js), so the
   browser handles its buttons, the Escape key and clicks outside it. */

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
const sidebar = document.getElementById('sidebar');
sidebar.insertAdjacentHTML('beforeend', `
  <ul>${items}</ul>
  <div class="sidebar-footer">
    <div class="footer-image">
      <img alt="${sidebarConfig.footerImage.alt}" id="footer-image">
    </div>
  </div>`);

// Start keyboard users inside the sidebar. (The "autofocus" attribute is unreliable here in Safari.)
sidebar.addEventListener('toggle', (event) => {
  if (event.newState === 'open') sidebar.querySelector('.menu-icon').focus({ preventScroll: true });
});
