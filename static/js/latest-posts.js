/* My Space on the homepage: the latest posts, read from the My Space page.
   A new post only has to be added there. */

import { cleanText, readPage } from './read-page.js';

const HOW_MANY = {
  ofEachCategory: 2,
  except: { 'Blog Posts': 3 }, // categories that show another number, by their heading on My Space
  inTotal: 10
};

/** "01-11-2026" as 20261101, so that dates can be compared. Without a full date: 0 */
function getDate(card) {
  const [, day, month, year] = cleanText(card.querySelector('.blog-date')).match(/(\d{2})-(\d{2})-(\d{4})/) ?? [];
  return year ? Number(year + month + day) : 0;
}

const newestFirst = (a, b) => b.date - a.date;

function getLatestPosts(mySpace) {
  return [...mySpace.querySelectorAll('.blog-posts-grid')].flatMap((grid) => {
    const category = cleanText(grid.previousElementSibling); // the heading above the cards
    return [...grid.querySelectorAll('.blog-post-card')]
      .map((card) => ({ card, category, date: getDate(card) }))
      .filter((post) => post.date)
      .sort(newestFirst)
      .slice(0, HOW_MANY.except[category] ?? HOW_MANY.ofEachCategory);
  }).sort(newestFirst).slice(0, HOW_MANY.inTotal);
}

/** The card as it is on My Space, with its category in the corner of the picture */
function createCard({ card, category }) {
  const copy = document.importNode(card, true);
  const label = document.createElement('span');
  label.className = 'blog-post-category';
  label.textContent = category;

  const picture = copy.querySelector('.blog-post-image');
  picture.append(label);
  picture.querySelector('img').loading = 'lazy';
  return copy;
}

async function showLatestPosts(container) {
  try {
    const posts = getLatestPosts(await readPage('/my-space/'));
    if (!posts.length) throw new Error('There are no posts with a full date');
    container.append(...posts.map(createCard));
  } catch (error) {
    console.error('The latest posts could not be shown:', error);
    container.closest('section').hidden = true; // better than an empty section
  }
}

const container = document.getElementById('blog-posts-container');

/** Resolves once the posts are on the page. On other pages, straight away */
export const postsShown = container ? showLatestPosts(container) : Promise.resolve();
