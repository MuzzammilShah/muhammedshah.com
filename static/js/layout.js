/* Loaded in <head>, before the page is drawn. It does two things:

   1. Applies the saved theme.
   2. Defines the markup that every page shares, as two HTML tags:

        <site-header></site-header>   the header bar and the sidebar (sidebar.js fills it)
            chat-ai     attribute: show the Chat AI button
            no-search   attribute: hide the search icon
        <site-search></site-search>   the search popup

   What happens on click lives in the modules loaded by main.js. */

if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark-theme');
}

const CHAT_AI_BUTTON = `
      <button class="chat-ai-btn">
        <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chatAiSparkleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0d47a1"/>
              <stop offset="50%" stop-color="#116bba"/>
              <stop offset="100%" stop-color="#1d80d0"/>
            </linearGradient>
          </defs>
          <!-- Big central star -->
          <path d="M110 30 C120 70, 140 90, 180 110 C140 120, 120 140, 110 180 C100 140, 80 120, 40 110 C80 100, 100 70, 110 30Z"
                stroke="currentColor" stroke-width="5" fill="currentColor"/>
          <path class="chat-ai-sparkle-fill" d="M110 30 C120 70, 140 90, 180 110 C140 120, 120 140, 110 180 C100 140, 80 120, 40 110 C80 100, 100 70, 110 30Z"
                fill="url(#chatAiSparkleGradient)"/>

          <!-- Top-left small star (spacing mirrored to match bottom-left star) -->
          <path d="M50 20 C55 35, 65 45, 80 50 C65 55, 55 65, 50 80 C45 65, 35 55, 20 50 C35 45, 45 35, 50 20Z"
                stroke="currentColor" stroke-width="4.5" fill="currentColor"/>
          <path class="chat-ai-sparkle-fill" d="M50 20 C55 35, 65 45, 80 50 C65 55, 55 65, 50 80 C45 65, 35 55, 20 50 C35 45, 45 35, 50 20Z"
                fill="url(#chatAiSparkleGradient)"/>

          <!-- Bottom-left small star -->
          <path d="M50 140 C55 155, 65 165, 80 170 C65 175, 55 185, 50 200 C45 185, 35 175, 20 170 C35 165, 45 155, 50 140Z"
                stroke="currentColor" stroke-width="4.5" fill="currentColor"/>
          <path class="chat-ai-sparkle-fill" d="M50 140 C55 155, 65 165, 80 170 C65 175, 55 185, 50 200 C45 185, 35 175, 20 170 C35 165, 45 155, 50 140Z"
                fill="url(#chatAiSparkleGradient)"/>
        </svg>
        <span>Chat AI</span>
        <svg class="chat-ai-border-sweep" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chatAiTrackGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style="stop-color: var(--chat-ai-track-c1, #90caf9)"/>
              <stop offset="50%" style="stop-color: var(--chat-ai-track-c2, #42a5f5)"/>
              <stop offset="100%" style="stop-color: var(--chat-ai-track-c3, #1565c0)"/>
            </linearGradient>
            <linearGradient id="chatAiSweepGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style="stop-color: var(--chat-ai-dash-c1, #0d47a1); stop-opacity: 0"/>
              <stop offset="12%" style="stop-color: var(--chat-ai-dash-c1, #0d47a1); stop-opacity: 1"/>
              <stop offset="38%" style="stop-color: var(--chat-ai-dash-c2, #1e88e5); stop-opacity: 1"/>
              <stop offset="62%" style="stop-color: var(--chat-ai-dash-c3, #29b6f6); stop-opacity: 1"/>
              <stop offset="88%" style="stop-color: var(--chat-ai-dash-c4, #80deea); stop-opacity: 1"/>
              <stop offset="100%" style="stop-color: var(--chat-ai-dash-c4, #80deea); stop-opacity: 0"/>
            </linearGradient>
          </defs>
          <rect class="chat-ai-border-track" x="2" y="2" width="calc(100% - 4px)" height="calc(100% - 4px)" rx="20" ry="20"
                fill="none" stroke="url(#chatAiTrackGradient)" stroke-width="4"/>
          <rect class="chat-ai-border-dash" x="2" y="2" width="calc(100% - 4px)" height="calc(100% - 4px)" rx="20" ry="20"
                pathLength="100" fill="none" stroke="url(#chatAiSweepGradient)" stroke-width="4"/>
        </svg>
      </button>`;

const SEARCH_ICON = `
      <button type="button" class="search-icon" aria-label="Search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/>
          <line x1="16" y1="16" x2="22" y2="22" stroke="currentColor" stroke-width="2"/>
        </svg>
      </button>`;

// The menu button and the sidebar's close button share one look and one position, so opening
// the sidebar seems to leave the button in place. The browser does the opening and closing.
const menuButton = (label, action) => `
    <button type="button" class="menu-icon" aria-label="${label}" popovertarget="sidebar" ${action}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="menu-icon-svg">
        <rect x="3" y="4" width="18" height="16" rx="4" stroke="currentColor" stroke-width="2"/>
        <line x1="10" y1="4" x2="10" y2="20" stroke="currentColor" stroke-width="2"/>
        <line x1="5" y1="8" x2="8" y2="8" stroke="currentColor" stroke-width="2"/>
        <line x1="5" y1="12" x2="8" y2="12" stroke="currentColor" stroke-width="2"/>
        <line x1="5" y1="16" x2="8" y2="16" stroke="currentColor" stroke-width="2"/>
      </svg>
    </button>`;

const THEME_TOGGLE = `
      <div class="theme-toggle">
        <svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
        <svg class="moon-icon" xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      </div>`;

customElements.define('site-header', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
  <div class="header-bar">${menuButton('Open menu', '')}
    <div class="right-icons">${this.hasAttribute('chat-ai') ? CHAT_AI_BUTTON : ''}${this.hasAttribute('no-search') ? '' : SEARCH_ICON}${THEME_TOGGLE}
    </div>
  </div>
  <nav class="sidebar" id="sidebar" aria-label="Main menu" popover>${menuButton('Close menu', 'popovertargetaction="hide"')}
  </nav>`;
  }
});

customElements.define('site-search', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
  <div id="search-modal" class="search-modal">
    <div class="search-container">
      <div class="search-input-wrapper">
        <div class="search-icon-left">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
            <line x1="16" y1="16" x2="22" y2="22" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <input
          type="text"
          id="search-input"
          placeholder="Search for projects, skills, or topics"
          autofocus
        />
        <button class="search-clear-button" id="search-clear-button">Clear</button>
        <div class="search-close-button">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </div>
      <ul id="search-results"></ul>
    </div>
  </div>`;
  }
});
