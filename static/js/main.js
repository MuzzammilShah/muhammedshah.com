/* Entry point: every page loads this one file.
   Each module checks whether its part exists on the page and does nothing if not. */

import './smooth-scroll.js';
import './theme.js';
import './sidebar.js';
import './chat-button.js';
import './search.js';
import './navigation.js';
import './work-projects.js';
import './year-filter.js';
import './about-swiper.js';
import './get-in-touch.js';
import './latest-posts.js';
import './latest-work-projects.js';
import './blog-carousel.js';
import './durations.js';
import './loading-screen.js';
import './footer.js';

// Fade the page content in
document.querySelector('.container')?.classList.add('fade-up');
