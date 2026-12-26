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
- **One filter button on a page, on every screen size.** With one thing to filter by, the button has its name ("Year"). With two or more, they are groups with a heading in one "Filter" dropdown.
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
| `smooth-scroll.js` | Smooth scrolling with a mouse or trackpad (Lenis), and `scrollPageTo` for the other modules |
| `work-projects.js`, `work-projects-chart.js` | The Work Projects page: the list, and the chart above it |
| `year-filter.js` | The filter on the project and certification pages: Year, and on Work Projects also Company and Category |
| `latest-posts.js`, `latest-work-projects.js` | The latest posts and work projects on the homepage, read from their own pages |
| `about-swiper.js` | About Me: the three slides and their tabs |
| `get-in-touch.js` | "get in touch" in About Me: dims the page while the icons to reach the owner stand out |
| `stats-bar.js`, `durations.js` | Homepage totals, and time worked at each company |
| `loading-screen.js`, `blog-carousel.js`, `chat-button.js`, `footer.js` | Homepage parts. `blog-carousel.js` also makes the cards on My Space clickable |
| `read-page.js`, `project-details.js`, `dates.js`, `create-element.js`, `keep-swipe-inside.js` | Small helpers that the others share |

## Content other code depends on

Search, the filters, the chart, and the totals and latest entries on the homepage read the pages themselves, so there is no list of entries to update. They rely on this markup:

- An entry is `<section id="..." class="searchable-section" data-name="...">` with an `h3` title. The `id` must be unique on the page and should not change later, because links and search results point to it. `data-name` is the category.
- The homepage totals count `.work-project`, `.project` and `.certification`, each on its own page. Keep that class on the element inside the section.
- Project entries need a `<strong>Timeline:</strong>` line. The year filter counts every year in the range, and "Present" or "Since" runs up to this year.
- A work project is a title, a `Company:` line, a `Timeline:` line such as "Mar 2026 - Present", and one short text, in that order. The chart, the list and the homepage are made from these four and `data-name`. A project that was maintained after it was built also gets a `Maintained:` line after its timeline, such as "Mar 2026 - Present". It is blue until that "Present" becomes a date. After that it counts as finished, and a dotted line and "Maintained until ..." keep showing how long it lasted. The year filter only looks at the timeline. The logo of a new company goes in `COMPANY_LOGOS` in `work-projects.js`.
- In a page with filters, each category is an `h4` followed by its list of entries. `data-filters` on `#year-filter-container` names what to filter by. Without it, there is only Year.
- Jobs use `data-start-date="Sep 2023"` and, once ended, `data-end-date="Jul 2024"`: the month after the last one, so that the last one counts in full. They are on the homepage and on Work Experience, so change both. The total is only on the homepage, in years and months. Do not turn it into a decimal: 3 yrs 7 mo is 3.6 years, which reads like another number.
- In the dates of the current role, `<span class="present">Present</span>` makes it green and gives it the pulsing dot. Remove the span when the role ends. The homepage only shows the title and dates of each role. On Work Experience, a role that is split by year has its earlier year in `.earlier-period`.
- Posts on My Space are `.blog-post-card` inside `.blog-posts-grid`, with the category in the `h4` above. The homepage only shows posts with a full date (`01-11-2026`).
- The homepage shows the latest 3 blog posts and the latest 2 of every other My Space category, 10 cards at most. When a new category is added, ask the owner how many of it to show. With five categories, show the latest 2 of each. The numbers are at the top of `latest-posts.js`.
- A new page goes in both `menuItems` (`sidebar.js`) and `pagesToIndex` (`search-index.js`).

## Images

- Pictures are WebP, quality 90, at their full pixel size: thumbnails are 1280x720. Do not make them smaller, or they look pixelated on phones. Logos shown at 54px or less are lossless WebP, 540px.
- Icons for the browser and phone, `static/icons/` and the pictures in `README.md` stay PNG.
- Pictures below the first screen get `loading="lazy"`. If their box has no fixed height in the CSS, also give them a `width` and `height`, so that nothing jumps when they load.

## Text sizes

The same kind of text has the same size on every page. The sizes are variables at the top of `base.css`, with their values for phones at the end of that file. To change one, change it there, never for a single page.

| Variable | Used for |
| --- | --- |
| `--size-heading` | The heading of a page, or of a section on the homepage |
| `--size-subheading` | What entries are grouped by: category, year, company |
| `--size-title` | The title of an entry: project, role, certification, degree |
| `--size-text` | Descriptions and other text, and the title inside a blog post card |
| `--size-details` | Dates and durations |
| `--size-label` | Buttons ("View Project") and skill labels |

- The homepage is the reference: an entry looks the same there and on its own page.
- The title of an entry leads. Buttons and skill labels are as large as each other, and smaller than the title.
- The title inside a card is smaller than the titles of other entries, so that the heading above the cards leads.
- `--size-label` is as small as it can be on phones. Any smaller is hard to read and tap.

## Hover, highlights and spacing

- Titles that are links, and other bold links such as "get in touch", get an underline on hover. A link inside a text is the other way around: underlined, until the pointer is on it.
- The icons at the top of the homepage rise a little on hover, with a soft shadow (a glow in the dark theme) and their name below. The names are in `data-name`.
- "get in touch" shows the same effect on every icon with `data-contact`, while the page dims for 2 seconds. The icons rise and go down one by one, from left to right. It never blocks a click, and a click or a scroll ends it at once. Contact details are only in those icons, so point to them instead of repeating them.
- Dimming the page always uses `--color-dim`, so that it looks the same as behind the sidebar.
- On Personal Projects, the space between the title and the buttons is the same with and without a status badge.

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
- **Icons at the top.** An invisible edge below each icon (`::before`) keeps the pointer on it when it rises. Without it, the icon flickers. The name goes away at once and does not fade, or two names overlap when the pointer moves along the icons. The hover is only for a mouse or trackpad, because on a phone it would stay after a tap.
- **Layers.** Header 1000, sidebar and the dimmer of "get in touch" 1001, search popup, loading screen and the icons that stand out 1002. After its fade-in, the content of a page stays a layer of its own, below the header. The homepage switches that off in `index.css`, or the icons could not come out above the dimmer.
- **Quick taps.** Tapping two buttons quickly one after the other makes iPhones zoom in, unless `touch-action: manipulation` is set, as `base.css` does for every `button`. Anything else that is tapped often needs it too.
- **Input text size.** Keep inputs at 16px or more, or iPhones zoom in.
- **Scrolling the page.** While smooth scrolling is still gliding, it undoes any other scroll. Always use `scrollPageTo` from `smooth-scroll.js`, never `window.scrollTo` or `scrollIntoView` on something in the page.
- **Smooth scrolling and the page lock.** Lenis only stops behind the search popup and the sidebar because of the `overflow` transition in `base.css`. Anything that scrolls up and down by itself needs `data-lenis-prevent`, and anything that scrolls sideways `data-lenis-prevent-horizontal`.
- **Swiping sideways.** At either end, a swipe on a trackpad would go back or forward a page, and Safari does not always respect `overscroll-behavior-x`. Use `keepSwipeInside` on everything that scrolls sideways. About Me is as tall as the slide it shows, so a short one can leave the pointer below it. `about-swiper.js` still catches the next swipes there, until the pointer moves.
- **About Me on phones.** `about-swiper.js` moves the slides with the finger itself, and `touch-action` in `index.css` stops the browser from scrolling them. It uses touch events, because Safari on iPhones cancels pointer events halfway through a swipe. Do not give this back to the browser: iPhones bounce at the first and last slide, which pushes them sideways, and can stop with a slide half faded.
- **Work projects chart.** Green is ongoing, blue is maintained, and black (light grey in the dark theme) is finished. Only ongoing projects have the pulsing dot. The blue was picked to be easy to tell from the green, so check that again before changing either. In January the new year and "Today" are close together: look at the chart with that date too after changing its sizes.
- **Work project rows.** `work-projects.js` turns the sections from the HTML into the rows, instead of making new ones, so that links to their ids keep working.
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
4. Test Safari as well as Chrome. A desktop browser does not show how the iPhone keyboard, status bar or swipes behave, so give the owner a short list to check on a real iPhone.

What saves time and trouble:

- **Swipes on a phone.** Simulated touches passed while Safari on a real iPhone did not swipe at all. Say that a swipe is fixed only after the owner has tried it. With "Go Live" running, a phone on the same Wi-Fi can open the site at the computer's own address, with port 5500.
- **Test browsers.** Run two test scripts at a time at most, with about three pages open in each. More than that overloads the test server, and the failed downloads look like bugs in the site.
- **Cleaning up.** Stop the servers and browsers you started, and only those: port 5500 is the owner's. Delete old screenshots and recordings when done.
- **Screen recordings.** Take still pictures from them, about ten per second around the problem, and look at those side by side. Use `ffmpeg` if it is installed. If not, ask the owner before installing it.
- **Dates.** The chart, the filters and the totals change with today's date. Try a later date in the test browser as well.

Keep this file and `README.md` up to date when the structure or a rule changes.
