/**
 * @param {number|{ amount: number|null, currency: string }|null|undefined} value a backend amount, plain or with its currency
 * @returns {number|null|undefined} the plain amount; null and undefined pass through
 */
export function amountOf(value) {
  if (value !== null && typeof value === 'object') return value.amount ?? null;
  return value;
}

/**
 * @param {string|null|undefined} value
 * @returns {string|null} the trimmed text, or null when blank
 */
export function textOrNull(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text || null;
}
