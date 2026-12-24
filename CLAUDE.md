# muhammedshah.com

Instructions for AI agents working on this site. `README.md` has the overview for people: read its folder structure and "Where to change things" table first. This file adds the rules, and the things that are easy to break.

The site is a personal portfolio in plain HTML, CSS and JavaScript, hosted on GitHub Pages.

## Rules

- **No framework, no build step, no package manager.** What is in the repo is what the browser gets.
- **Merging to `main` publishes the site.** Work on a feature branch. Do not push, open a pull request or merge without the owner's go-ahead.
- **Everything in the repo is public**, this file included. Keep test scripts, screenshots, notes and anything private out of it.
- **Keep the look and the content.** The site is minimal, modern and professional. Improve what exists rather than rebuilding it, and do not reword the content unless asked.
- **Prefer what browsers already do** (`<dialog>`, `popover`, CSS), then a small, well-maintained library, then custom code. A library is a file in `static/js/vendor/` with its name, version and licence at the top, never a CDN link.
- **Everything must work** in light and dark themes, on desktop and phones, with only a keyboard, and with `prefers-reduced-motion`.
- For anything visible that was not asked for, ask first.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html`, `index.css` | Homepage, and the styles only it uses |
| `work-projects/`, `personal-projects/`, `certifications/`, `education/`, `work-experience/`, `my-space/` | One folder per page: `index.html` and a CSS file named after the folder |
| `404.html`, `404.css` | Page not found |
| `static/css/main.css` | Imports every shared stylesheet, one per component |
| `static/js/layout.js` | Shared markup: `<site-header>` (add `chat-ai` for the Chat AI button) and `<site-search>`. Also applies the saved theme |
| `static/js/main.js` | Imports one module per feature |
| `static/js/vendor/` | Code by others. Do not edit it |

How a page is put together:

- `layout.js` is a normal script in `<head>`, so that the theme and header are there before the page is drawn. `main.js` is a module and runs after the HTML is read.
- Every page loads every module. Each one checks whether its part is on the page and does nothing if not.
- Paths to shared files start with `/`, because pages sit at different depths.

JavaScript modules in `static/js/`:

| Module | Does |
| --- | --- |
| `sidebar.js` | Menu items, opening and closing |
| `theme.js` | Light and dark button |
| `search.js` | Search popup: suggestions, results, keyboard, position on phones |
| `search-index.js` | Which pages search covers, how words match and rank |
| `navigation.js` | Arriving at a section: reveal it, scroll to it, tint the matched words |
| `work-projects.js` | "Read more" on work projects |
| `year-filter.js` | Year filter on the project and certification pages |
| `stats-bar.js`, `durations.js` | Homepage totals, and time worked at each company |
| `loading-screen.js`, `skills-tabs.js`, `about-swiper.js`, `blog-carousel.js`, `chat-button.js`, `footer.js` | Homepage parts. `blog-carousel.js` also makes the cards on My Space clickable |

## Content other code depends on

Search, the year filter and the homepage totals read the pages themselves, so there is no list of entries to update. They rely on this markup:

- An entry is `<section id="..." class="searchable-section" data-name="...">` with an `h3` title (`.skill-label` for homepage skills). The `id` must be unique on the page and should not change later, because links and search results point to it. `data-name` is the category.
- The homepage totals count `.work-project`, `.project` and `.certification`, each on its own page. Keep that class on the element inside the section.
- Project entries need a `<strong>Timeline:</strong>` line. The year filter counts every year in the range, and "Present" or "Since" runs up to this year. On work projects, everything after this line folds under "Read more".
- In a page with the year filter, each category is an `h4` followed by its list of entries.
- Jobs use `data-start-date="Sep 2023"` and, once ended, `data-end-date="Jul 2024"`.
- Posts on My Space are `.blog-post-card` inside `.blog-posts-grid`.
- A new page goes in both `menuItems` (`sidebar.js`) and `pagesToIndex` (`search-index.js`).

## Code style

- Use plain, full names (`openSearch`, `visibleArea`). The code should be readable by someone new to it.
- Each file starts with a short comment on what it does. Other comments explain why, in plain words, and only where it is not obvious.
- Styles for one page go in that page's CSS file. Styles used by two or more go in `static/css/`, one file per component, imported in `main.css`.
- Take colours from the variables at the top of `base.css`. Colours for one component are variables at the top of its own file, with dark values under `html.dark-theme`.
- Phones are `@media (max-width: 768px)`, at the end of the file.
- `innerHTML` is only for fixed markup written in the code. Text from a visitor or read from a page goes in with `textContent` or `append`.
- Use real `<button>` and `<a>` elements, with an `aria-label` when there is only an icon.
- Remove code that is no longer used. Do not leave it commented out.
- Commit messages are one sentence that says what changes ("Add a custom page not found page"), with details below if needed.

## Easy to break

These look like things to tidy up, but each one fixes a real problem.

- **iPhone status bar.** Safari colours the area behind the clock from the fixed element at the top of the page. An invisible layer over the header breaks this, even with `pointer-events: none`. Closed overlays must be `visibility: hidden`, as the sidebar dimmer is.
- **Search popup on phones.** The iPhone keyboard shifts the visible part of the page, and fixed elements do not follow. `search.js` tracks `visualViewport` and passes it to `search.css` as `--visible-top` and `--visible-height`. Do not go back to a fixed `top` or `vh` heights.
- **Page scroll lock.** `base.css` locks the page while the search popup or sidebar is open, and always reserves the scrollbar's space so nothing moves sideways. Add a new overlay to that same rule. In the search popup, a `touchmove` listener also keeps a finger from moving the page.
- **Sidebar button.** There is one button, inside the popover. Do not connect it with `popovertarget`: in Chrome, the Tab key then gets stuck on it.
- **Dark sidebar colour.** The logo image has `#121212` baked in, so the dark sidebar must keep `--color-bg`.
- **Focus outlines.** `base.css` removes them, so anything interactive needs its own `:focus-visible` style. It also clears the background of a pressed `div` or `button`: set it again in `:active` where it should stay.
- **Layers.** Header 1000, sidebar 1001, search popup and loading screen 1002.
- **Input text size.** Keep inputs at 16px or more, or iPhones zoom in.
- **Arriving at a section.** `navigation.js` waits a moment after the page loads before it scrolls, because Safari does its own scroll to the `#section` first.

## Big design changes: wireframes first

Before a big change to the design, show it as wireframes inside the site, and build it only once the owner has approved it.

1. On a feature branch, make a `wireframes/` folder with one page that loads the site's own styles, header and scripts, and reads its real content. The options then look and behave like the finished site. Leave the site's own files alone.
2. For each section, show two or three options with buttons to switch between them, and a short note on what each is good at and which one you suggest. Keep notes visibly separate from the design.
3. Include both themes, a phone view, and working filters, swipes and links, so the owner can try them and not only look.
4. After each round of feedback, keep what was agreed and offer new options only for what was not.
5. Once all is approved, write a plan for the build. Delete `wireframes/` before merging, since merging publishes it.

## Checking a change

There are no automated tests in the repo. Check in a real browser, before and after:

1. Serve the folder, for example with "Go Live" in VS Code (port 5500) or `python3 -m http.server`. Opening the files directly does not work.
2. Look at the changed part in both themes, at desktop and phone widths, with the keyboard, and with reduced motion on.
3. After changing anything shared, check that the other pages still look the same.
4. Test Safari as well as Chrome. A desktop browser does not show how the iPhone keyboard or status bar behaves, so give the owner a short list to check on a real iPhone.

Keep this file and `README.md` up to date when the structure or a rule changes.
