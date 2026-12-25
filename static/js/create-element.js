/** Makes an element. The text goes in as text, never as HTML, so nothing in it needs escaping */
export function createElement(tag, className = '', text = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}
