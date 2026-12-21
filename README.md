<div align="center">
<img src="static/images/readme-main-image.png" alt="Muhammed Shah Portfolio" width="70%">
</div>

&nbsp;

<div align="center">
<h3>Welcome to the code repository for my personal portfolio site!</h3>
<p>The site is currently hosted and is live, You can view it <a href="https://muhammedshah.com">here</a>🚀</p>
</div>

&nbsp;

<div align="center">
<img src="static/images/design-prototypes-1.png" alt="Prototype Mockups" width="100%">
</div>

&nbsp;

## How the site is organised

Plain HTML, CSS and JavaScript. There is no framework and no build step. Merging to `main` publishes the site.

```
index.html, index.css      Homepage, and styles only the homepage uses
work-projects/ (etc.)      One folder per page: its HTML and the styles only it uses
404.html, 404.css          Shown for any address that does not exist
static/css/main.css        Shared styles. Every page links this one file, which imports the rest
static/js/layout.js        Header bar and search popup markup, and the saved theme
static/js/main.js          Every page links this one file, which imports one module per feature
static/js/vendor/          Code by others: MiniSearch, which does the matching in search
static/images/             Images
CLAUDE.md                  Rules and known pitfalls, for AI agents working on the site
```

**Where to change things**

| To change | Edit |
| --- | --- |
| Menu items in the sidebar | `menuItems` in `static/js/sidebar.js` |
| Header icons or the Chat AI button | `static/js/layout.js` |
| Light and dark colours | the top of `static/css/base.css` |
| Pages covered by search | the top of `static/js/search-index.js` |
| Suggestions in search | the top of `static/js/search.js` |
| How one page looks | the CSS file in that page's folder |

**Adding an entry** (project, certification, and so on): copy an existing `<section class="searchable-section">` block on that page and give it a new, unique `id`. Search, the year filter and the homepage totals pick it up by themselves. On the project pages, keep the "Timeline:" line, because the year filter reads it.

**Adding a page**: copy an existing page's folder, change its content, then add it to `menuItems` in `static/js/sidebar.js` and to `pagesToIndex` in `static/js/search-index.js`.

**Previewing locally**: run `python3 -m http.server 8000` in this folder and open <http://localhost:8000>. Opening the HTML files directly does not work.
