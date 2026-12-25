/* Months as numbers, so that dates can be compared and subtracted */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const today = new Date();
export const THIS_MONTH = today.getFullYear() * 12 + today.getMonth();

/** "Sep 2024", "Sept 2024" or "September 2024" as a number of months. Anything else, such as "Present": this month */
export function toMonth(text) {
  const [, month, year] = text.match(/([a-z]{3})[a-z]*\s+(\d{4})/i) ?? [];
  return month ? Number(year) * 12 + MONTHS.indexOf(month.toLowerCase()) : THIS_MONTH;
}

export const yearOf = (month) => Math.floor(month / 12);
