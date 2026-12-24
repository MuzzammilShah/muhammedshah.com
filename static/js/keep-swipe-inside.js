/* Keeps a sideways swipe with a trackpad inside the part of the page that scrolls sideways.
   At either end there is nothing left to scroll, and the browser would go back or forward a page.
   CSS has "overscroll-behavior-x" for this, but Safari does not always respect it. */

export function keepSwipeInside(scroller) {
  scroller.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return; // up or down: scrolls the page
    if (scroller.scrollWidth <= scroller.clientWidth) return; // everything fits, there is nothing to swipe

    // From the very first movement, however small. After that it is too late to stop it
    const atStart = scroller.scrollLeft <= 0 && event.deltaX < 0;
    const atEnd = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1 && event.deltaX > 0;
    if (atStart || atEnd) event.preventDefault();
  }, { passive: false });
}
