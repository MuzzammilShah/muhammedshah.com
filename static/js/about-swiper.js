/* About Me: three slides to swipe between, with their names as tabs.
   The browser does the swiping. This turns how far it has been scrolled into a fade (see index.css).
   To add a slide, add its tab and its slide to index.html. */

import { keepSwipeInside } from './keep-swipe-inside.js';

const swiper = document.getElementById('aboutme-swiper');
if (swiper) initSwiper(swiper);

function initSwiper(swiper) {
  const track = swiper.querySelector('.aboutme-track');
  const stage = swiper.querySelector('.aboutme-stage');
  const slides = [...swiper.querySelectorAll('.aboutme-slide')];
  const tabs = slides.map((slide) => document.getElementById(slide.getAttribute('aria-labelledby')));
  const hasPointer = window.matchMedia('(hover: hover)').matches;
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = 0;
  let target = 0;
  let isFadingOver = false;

  swiper.style.setProperty('--slide-count', slides.length);
  slides.forEach((_, i) => {
    const stop = document.createElement('div');
    stop.className = 'aboutme-stop';
    stop.style.setProperty('--slide-number', i);
    track.append(stop);
  });

  /** How far to scroll from one slide to the next */
  const travel = () => (swiper.scrollWidth - swiper.clientWidth) / (slides.length - 1);

  function draw() {
    const position = Math.min(Math.max(swiper.scrollLeft / travel(), 0), slides.length - 1);
    current = Math.round(position);

    slides.forEach((slide, i) => {
      const distance = Math.abs(position - i);
      slide.style.opacity = Math.max(0, 1 - distance * 2); // one is gone before the next one comes
      slide.style.visibility = distance < 0.5 ? 'visible' : 'hidden';
    });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === current);
      tab.tabIndex = i === current ? 0 : -1; // the arrow keys reach the others
    });

    // With a mouse or trackpad, always as tall as the tallest slide. Otherwise the pointer could end
    // up below a short slide, where a swipe back leaves the page. On phones the height follows the slide
    const heights = slides.map((slide) => slide.offsetHeight);
    const before = Math.floor(position);
    const after = Math.min(before + 1, slides.length - 1);
    const height = hasPointer
      ? Math.max(...heights)
      : heights[before] + (heights[after] - heights[before]) * (position - before);
    stage.style.height = `${height}px`;
  }

  const jumpTo = (i) => swiper.scrollTo({ left: i * travel(), behavior: 'instant' });

  /** To the slide next to this one: scroll there. Further away: fade straight over, so that the
      slides in between are never seen */
  function goTo(i) {
    target = i;
    if (isFadingOver) return; // it ends on the latest target
    if (calmMotion.matches) jumpTo(i);
    else if (Math.abs(i - current) < 2) swiper.scrollTo({ left: i * travel(), behavior: 'smooth' });
    else fadeOver();
  }

  async function fadeOver() {
    isFadingOver = true;
    const heightBefore = stage.offsetHeight;
    const fadeOut = stage.animate({ opacity: [1, 0] }, { duration: 200, easing: 'ease', fill: 'forwards' });
    await fadeOut.finished;

    jumpTo(target);
    draw();
    fadeOut.cancel();
    stage.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease' });
    stage.animate({ height: [`${heightBefore}px`, stage.style.height] }, { duration: 250, easing: 'ease' });
    isFadingOver = false;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => goTo(i));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = Math.min(Math.max(i + step, 0), tabs.length - 1);
      tabs[next].focus({ preventScroll: true });
      goTo(next);
    });
  });

  keepSwipeInside(swiper);
  swiper.addEventListener('scroll', draw, { passive: true });

  // In the next frame, because drawing changes the size of what is being watched
  const resized = new ResizeObserver(() => requestAnimationFrame(draw));
  [swiper, ...slides].forEach((element) => resized.observe(element));
}
