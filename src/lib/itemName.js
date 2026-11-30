/**
 * @param {string|null|undefined} english
 * @param {string|null|undefined} arabic
 * @param {string} [fallback]
 * @returns {string} the English name, else the Arabic one, else the fallback
 */
export function itemName(english, arabic, fallback = '—') {
  return english?.trim() || arabic?.trim() || fallback;
}
