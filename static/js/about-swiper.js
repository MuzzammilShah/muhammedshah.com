/* About Me: three slides to swipe between, with their names as tabs.
   With a mouse or trackpad, the browser scrolls, and this turns how far into a fade (see index.css).
   A finger moves the fade directly, without scrolling. Otherwise iPhones bounce at the first and last
   slide, which pushes them sideways, and can stop for a moment with a slide half faded.
   To add a slide, add its tab and its slide to index.html. */

import { keepSwipeInside } from './keep-swipe-inside.js';

const FINGER_SWIPES_PX = 30; // less than this goes back to the same slide
const SLIDE_MS = 300;
const NEW_SWIPE_MS = 150; // a trackpad was still for this long: the next movement is a new swipe

const swiper = document.getElementById('aboutme-swiper');
if (swiper) initSwiper(swiper);

function initSwiper(swiper) {
  const track = swiper.querySelector('.aboutme-track');
  const stage = swiper.querySelector('.aboutme-stage');
  const slides = [...swiper.querySelectorAll('.aboutme-slide')];
  const tabs = slides.map((slide) => document.getElementById(slide.getAttribute('aria-labelledby')));
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = 0;
  let target = 0;
  let isFadingOver = false;
  let heldPosition = null; // while a finger or slideTo moves the slides, instead of scrolling
  let nextFrame;

  swiper.style.setProperty('--slide-count', slides.length);
  slides.forEach((_, i) => {
    const stop = document.createElement('div');
    stop.className = 'aboutme-stop';
    stop.style.setProperty('--slide-number', i);
    track.append(stop);
  });

  /** How far to scroll from one slide to the next */
  const travel = () => (swiper.scrollWidth - swiper.clientWidth) / (slides.length - 1);

  const withinSlides = (position) => Math.min(Math.max(position, 0), slides.length - 1);

  /** 0 is the first slide, 1 the second, and 0.5 is halfway between them */
  const getPosition = () => heldPosition ?? withinSlides(swiper.scrollLeft / travel());

  function draw() {
    const position = getPosition();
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

    // The height follows the slide, and what is below moves along
    const heights = slides.map((slide) => slide.offsetHeight);
    const before = Math.floor(position);
    const after = Math.min(before + 1, slides.length - 1);
    stage.style.height = `${heights[before] + (heights[after] - heights[before]) * (position - before)}px`;
  }

  function jumpTo(i) {
    cancelAnimationFrame(nextFrame);
    heldPosition = null;
    swiper.scrollTo({ left: i * travel(), behavior: 'instant' });
    draw();
  }

  function slideTo(i) {
    cancelAnimationFrame(nextFrame);
    const from = getPosition();
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(Math.max((now - startTime) / SLIDE_MS, 0), 1);
      if (progress === 1) {
        jumpTo(i);
        return;
      }
      heldPosition = from + (i - from) * (1 - (1 - progress) ** 2); // slows down towards the end
      draw();
      nextFrame = requestAnimationFrame(step);
    }
    nextFrame = requestAnimationFrame(step);
  }

  /** To the slide next to this one: slide there. Further away: fade straight over, so that the
      slides in between are never seen */
  function goTo(i) {
    target = i;
    if (isFadingOver) return; // it ends on the latest target
    if (calmMotion.matches) jumpTo(i);
    else if (Math.abs(i - current) < 2) slideTo(i);
    else fadeOver();
  }

  async function fadeOver() {
    isFadingOver = true;
    cancelAnimationFrame(nextFrame);
    const heightBefore = stage.offsetHeight;
    const fadeOut = stage.animate({ opacity: [1, 0] }, { duration: 200, easing: 'ease', fill: 'forwards' });
    await fadeOut.finished;

    jumpTo(target);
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

  /* ---------- Swiping with a finger ---------- */

  // Touch events and not pointer events: iPhones cancel those once they think the page may scroll.
  // The very first movement decides who gets the swipe, because after that it is too late to stop the page
  let finger = null;

  swiper.addEventListener('touchstart', (event) => {
    const { clientX, clientY } = event.touches[0];
    const isOneFinger = event.touches.length === 1;
    finger = isOneFinger && !isFadingOver ? { x: clientX, y: clientY, moved: 0, startSlide: null } : null;
  }, { passive: true });

  swiper.addEventListener('touchmove', (event) => {
    if (!finger) return;
    const { clientX, clientY } = event.touches[0];
    finger.moved = clientX - finger.x;

    if (finger.startSlide === null) {
      const isSideways = Math.abs(finger.moved) > Math.abs(clientY - finger.y);
      if (!isSideways || !event.cancelable) {
        finger = null; // up or down: scrolls the page
        return;
      }
      cancelAnimationFrame(nextFrame);
      finger.startSlide = heldPosition === null ? current : target; // the last swipe may still be sliding
    }
    event.preventDefault();
    const progress = Math.min(Math.max(-finger.moved / travel(), -1), 1); // one slide at a time
    heldPosition = withinSlides(finger.startSlide + progress);
    draw();
  }, { passive: false });

  function letGo() {
    if (!finger) return;
    const { moved, startSlide } = finger;
    finger = null;
    if (startSlide === null) return; // it was a tap

    const step = Math.abs(moved) < FINGER_SWIPES_PX ? 0 : -Math.sign(moved);
    goTo(withinSlides(startSlide + step));
  }
  swiper.addEventListener('touchend', letGo);
  swiper.addEventListener('touchcancel', letGo);

  /* ---------- Swiping with a trackpad ---------- */

  keepSwipeInside(swiper);
  swiper.addEventListener('scroll', draw, { passive: true });

  // A short slide can leave the pointer below the slides, where swiping back would leave the page.
  // So until the pointer moves or the page scrolls, swipes are still meant for the slides
  let lastSwipe = null;

  document.addEventListener('wheel', (event) => {
    const { clientX: x, clientY: y, deltaX, deltaY, timeStamp } = event;
    if (Math.abs(deltaX) <= Math.abs(deltaY)) {
      if (deltaY) lastSwipe = null; // up or down
      return;
    }

    if (swiper.contains(event.target)) {
      lastSwipe = { x, y, time: timeStamp, moved: 0, isDone: true }; // the browser scrolls this one
      return;
    }
    if (!lastSwipe || Math.hypot(x - lastSwipe.x, y - lastSwipe.y) > 3) return;

    event.preventDefault();
    event.stopPropagation(); // not for what is under the pointer now
    if (timeStamp - lastSwipe.time > NEW_SWIPE_MS) Object.assign(lastSwipe, { moved: 0, isDone: false });
    lastSwipe.time = timeStamp;
    lastSwipe.moved += deltaX;
    if (lastSwipe.isDone || Math.abs(lastSwipe.moved) < FINGER_SWIPES_PX) return;

    lastSwipe.isDone = true; // one slide for each swipe
    goTo(withinSlides(current + Math.sign(deltaX)));
  }, { passive: false, capture: true });

  // In the next frame, because drawing changes the size of what is being watched
  const resized = new ResizeObserver(() => requestAnimationFrame(draw));
  [swiper, ...slides].forEach((element) => resized.observe(element));
}
