/* Blog posts: arrows and drag to scroll on the homepage, and clickable cards everywhere */

import { keepSwipeInside } from './keep-swipe-inside.js';
import { postsShown } from './latest-posts.js';

const carousel = document.getElementById('blog-posts-container');
let dragDistance = 0; // tells a drag apart from a click

if (carousel) initCarousel(carousel);

function initCarousel(carousel) {
  const leftArrow = document.getElementById('blog-nav-left');
  const rightArrow = document.getElementById('blog-nav-right');
  const CARD_STEP = 300; // card width (280) + gap (20)

  /* ---------- Arrows ---------- */

  function updateArrows() {
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    leftArrow.classList.toggle('hidden', carousel.scrollLeft <= 0);
    rightArrow.classList.toggle('hidden', carousel.scrollLeft >= maxScroll - 5); // 5px for rounding
  }

  leftArrow.addEventListener('click', () => carousel.scrollBy({ left: -CARD_STEP, behavior: 'smooth' }));
  rightArrow.addEventListener('click', () => carousel.scrollBy({ left: CARD_STEP, behavior: 'smooth' }));
  carousel.addEventListener('scroll', updateArrows);
  postsShown.then(updateArrows);

  keepSwipeInside(carousel);

  /* ---------- Drag with the mouse ---------- */

  let isDragging = false;
  let startX = 0;
  let startScroll = 0;

  function stopDragging() {
    isDragging = false;
    carousel.style.cursor = 'grab';
  }

  carousel.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragDistance = 0;
    carousel.style.cursor = 'grabbing';
    startX = e.pageX;
    startScroll = carousel.scrollLeft;
  });

  carousel.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const moved = (e.pageX - startX) * 2; // scrolls twice as far as the mouse moves
    dragDistance = Math.abs(moved);
    carousel.scrollLeft = startScroll - moved;
  });

  carousel.addEventListener('mouseup', stopDragging);
  carousel.addEventListener('mouseleave', stopDragging);
  carousel.style.cursor = 'grab';
}

/* ---------- Clicking anywhere on a card opens its link ---------- */

document.addEventListener('click', (e) => {
  const card = e.target.closest('.blog-post-card');
  if (!card) return;

  if (dragDistance > 5) { // the end of a drag, not a click
    dragDistance = 0;
    return;
  }

  if (e.target.closest('a')) return; // the link handles itself

  const link = card.querySelector('.blog-post-title a');
  if (link) window.open(link.href, link.target || '_self', 'noopener,noreferrer');
});
