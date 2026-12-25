/* Smooth scrolling with a mouse or trackpad, by Lenis (static/js/vendor/lenis.js).
   Phones, "reduced motion" and older browsers keep their own scrolling. */

import Lenis from './vendor/lenis.js';

const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Lenis stops while the page is locked, for the search popup and the sidebar. It notices the lock
// with the help of a transition in base.css, which older browsers do not have
const noticesPageLock = CSS.supports('transition-behavior', 'allow-discrete');

const lenis = hasMouse && noticesPageLock && !calmMotion.matches
  ? new Lenis({ autoRaf: true, autoToggle: true, lerp: 0.12 })
  : null;

/** Scrolls the page to this distance from its top. Always use this one to scroll the page: while
    Lenis is still gliding, it undoes any other scroll */
export function scrollPageTo(top, { instantly = false } = {}) {
  lenis?.reset(); // ends the glide

  if (!lenis || instantly || calmMotion.matches) {
    window.scrollTo({ top, behavior: instantly || calmMotion.matches ? 'instant' : 'smooth' });
    return;
  }

  whenUnlocked(() => {
    lenis.resize(); // the page may just have become longer
    lenis.scrollTo(top);
  });
}

/** Right after the search popup closes, Lenis has not started again yet */
function whenUnlocked(run) {
  if (!lenis.isStopped) {
    run();
    return;
  }
  const stopWaiting = lenis.on('scroll', () => {
    if (lenis.isStopped) return;
    stopWaiting();
    run();
  });
}
