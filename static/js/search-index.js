/* What search can find, and how it matches words.
   The first time it is needed, it downloads the pages listed below and indexes:
     - every element with the class "searchable-section"
     - every post card on My Space
   Matching and ranking are done by MiniSearch (static/js/vendor/minisearch.js). */

const pagesToIndex = [
  { page: 'Overview', url: '/' },
  { page: 'My Space', url: '/my-space/' },
  { page: 'Work Experience', url: '/work-experience/' },
  { page: 'Work Projects', url: '/work-projects/' },
  { page: 'Certifications', url: '/certifications/' },
  { page: 'Personal Projects', url: '/personal-projects/' },
  { page: 'Education', url: '/education/' }
];

/* ---------- Words ---------- */

const WORD = /[\p{L}\p{M}\p{N}]+/gu;

/** "PostgreSQL" gives postgresql, postgre and sql, so that searching for "sql" finds it */
function wordForms(word) {
  const parts = word.split(/(?<=\p{Ll})(?=\p{Lu})/u);
  return [...new Set([word, ...parts])].map((form) => form.toLowerCase());
}

/** Where any of these words are in a text, as [{ start, end }] */
export function findWords(text, words) {
  return [...text.matchAll(WORD)]
    .filter(([word]) => wordForms(word).some((form) => words.includes(form)))
    .map(({ index, 0: word }) => ({ start: index, end: index + word.length }));
}

/* ---------- Reading the pages ---------- */

const cleanText = (element) => element?.textContent.replace(/\s+/g, ' ').trim() ?? '';

function readSection(section, { page, url }) {
  const titleElement = section.querySelector('h3, .skill-label');
  const title = cleanText(titleElement);
  const text = cleanText(section);

  return {
    url: `${url}#${section.id}`,
    title: title.replace(/[\s→:]+$/, ''),
    page,
    category: section.dataset.name ?? '',
    text: text.startsWith(title) ? text.slice(title.length).trim() : text,
    linksTo: titleElement?.querySelector('a')?.getAttribute('href') ?? ''
  };
}

function readPostCard(card, { page }) {
  const link = card.querySelector('.blog-post-title a');
  return {
    url: link.href,
    title: cleanText(link),
    page,
    category: cleanText(card.closest('.blog-posts-grid').previousElementSibling),
    text: [...card.querySelectorAll('.blog-post-meta > span')].map(cleanText).join(' · '),
    isExternal: true
  };
}

async function readPage(pageToIndex) {
  const response = await fetch(pageToIndex.url);
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');

  return [
    ...[...doc.querySelectorAll('.searchable-section')].map((el) => readSection(el, pageToIndex)),
    ...[...doc.querySelectorAll('.blog-posts-grid .blog-post-card')].map((el) => readPostCard(el, pageToIndex))
  ];
}

/** The homepage repeats some entries in short. Leave those out, their full version is indexed too */
function withoutTeasers(entries) {
  const isTeaser = (entry) => entry.page === 'Overview'
    && (pagesToIndex.some(({ url }) => url !== '/' && entry.linksTo.startsWith(url))
      || entries.some((other) => other.page !== 'Overview' && other.title === entry.title));

  return entries.filter((entry) => !isTeaser(entry));
}

/* ---------- Matching ---------- */

// Longer words may have a typo or two. Numbers may not: 2025 is not a typo of 2024
const allowedTypos = (term) => (term.length > 3 && !/\d/.test(term) ? 0.25 : false);

// Tried in this order until one finds something
const ATTEMPTS = [
  { isExact: true, options: { combineWith: 'AND' } },
  { isExact: false, options: { combineWith: 'AND', fuzzy: allowedTypos, maxFuzzy: 2 } },
  { isExact: false, options: { combineWith: 'OR', fuzzy: allowedTypos, maxFuzzy: 2 } }
];

async function buildSearch() {
  const [{ default: MiniSearch }, ...pages] = await Promise.all([
    import('./vendor/minisearch.js'),
    ...pagesToIndex.map(readPage)
  ]);

  const index = new MiniSearch({
    idField: 'url',
    fields: ['title', 'category', 'page', 'text'],
    storeFields: ['url', 'title', 'page', 'category', 'text', 'isExternal'],
    tokenize: (text) => text.match(WORD) ?? [],
    processTerm: wordForms,
    searchOptions: {
      processTerm: (term) => term.toLowerCase(),
      prefix: true, // "pyt" finds "python"
      boost: { title: 4, category: 1.5 }
    }
  });
  index.addAll(withoutTeasers(pages.flat()));

  /** Best matches first. Each has "words": the words on the page that matched */
  return function search(query) {
    for (const { isExact, options } of ATTEMPTS) {
      const found = index.search(query, options);
      if (found.length) {
        return { isExact, results: found.map((result) => ({ ...result, words: Object.keys(result.match) })) };
      }
    }
    return { isExact: true, results: [] };
  };
}

let ready;

/** Resolves to the search function. Builds the index once, and tries again if that failed */
export function loadSearch() {
  ready ??= buildSearch().catch((error) => {
    ready = undefined;
    throw error;
  });
  return ready;
}
