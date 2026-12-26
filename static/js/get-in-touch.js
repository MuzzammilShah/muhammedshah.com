/* "get in touch" in About Me: dims the page for a moment, so that the icons at the top which lead to
   a way to reach me stand out. Those have data-contact in index.html.
   Nothing is blocked meanwhile: whatever is clicked works straight away. How it looks is in index.css. */

import { scrollPageTo } from './smooth-scroll.js';

const SHOWN_MS = 2000;
const LEAVING_MS = 800; // until the last icon is down and the dimmer is gone, see index.css
const LONGEST_SCROLL_MS = 2000;

const getInTouch = document.getElementById('get-in-touch');
const icons = document.querySelectorAll('.social-links [data-contact]');

let endTimer;

const isAtTop = () => window.scrollY < 2;

/** The icons are at the top of the page, which may be out of view on a phone */
async function scrollToTop() {
  if (isAtTop()) return;
  scrollPageTo(0);
  const startTime = performance.now();
  while (!isAtTop() && performance.now() - startTime < LONGEST_SCROLL_MS) {
    await new Promise(requestAnimationFrame);
  }
}

async function pointAtIcons(event) {
  const isKeyboard = event.detail === 0;
  await scrollToTop();
  if (!isAtTop()) return; // scrolled away in the meantime

  stopPointing();
  document.body.classList.add('is-pointing-at-icons');
  endTimer = setTimeout(leaveOneByOne, SHOWN_MS);
  if (isKeyboard) icons[0].focus({ preventScroll: true });
}

function leaveOneByOne() {
  document.body.classList.replace('is-pointing-at-icons', 'is-leaving-icons');
  endTimer = setTimeout(stopPointing, LEAVING_MS);
}

/** Ends it at once, for when someone clicks or scrolls */
function stopPointing() {
  clearTimeout(endTimer);
  document.body.classList.remove('is-pointing-at-icons', 'is-leaving-icons');
}

if (getInTouch) {
  icons.forEach((icon, i) => icon.style.setProperty('--turn', i)); // they rise one after the other
  getInTouch.addEventListener('click', pointAtIcons);

  document.addEventListener('pointerdown', stopPointing);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') stopPointing();
  });
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) stopPointing();
  }, { passive: true });
}
