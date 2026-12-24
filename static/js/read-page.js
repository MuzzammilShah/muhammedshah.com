/* Reads another page of this site, for the parts that show or count what is on it.
   Each page is downloaded once, however many modules ask for it. They all get the same copy:
   take what you need from it with document.importNode, and leave the copy itself as it is. */

const pages = new Map();

export function readPage(url) {
  if (!pages.has(url)) {
    const page = download(url);
    page.catch(() => pages.delete(url)); // so that the next time tries again
    pages.set(url, page);
  }
  return pages.get(url);
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return new DOMParser().parseFromString(await response.text(), 'text/html');
}

/** The text of an element on one line. Empty if there is no element */
export const cleanText = (element) => element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
