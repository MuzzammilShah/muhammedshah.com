/* Homepage loading screen: types out the site name, then fades away
   and starts the stats bar */

import { startStatsBar } from './stats-bar.js';

const TEXT = 'muhammedshah.com';
const TYPING_MS = 60; // per letter
const PAUSE_MS = 1000;
const FADE_MS = 500; // same as the transition in index.css

const loadingScreen = document.getElementById('loading-screen');

/** Resolves once nothing covers the page. On pages without a loading screen, straight away */
let markVisible;
export const pageVisible = new Promise((resolve) => { markVisible = resolve; });

function type(index = 0) {
  if (index < TEXT.length) {
    document.getElementById('typewriter').textContent += TEXT[index];
    setTimeout(() => type(index + 1), TYPING_MS);
  } else {
    setTimeout(hideLoadingScreen, PAUSE_MS);
  }
}

function hideLoadingScreen() {
  loadingScreen.style.opacity = '0';
  setTimeout(() => {
    loadingScreen.style.display = 'none';
    markVisible();
    startStatsBar();
  }, FADE_MS);
}

if (loadingScreen) window.addEventListener('load', () => type());
else markVisible();
