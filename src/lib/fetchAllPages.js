export const MAX_TAKE = 200;

const PARALLEL_REQUESTS = 4;

/**
 * @param {(skip: number, take: number) => Promise<{ rows: Array, total: number }>} fetchPage
 * @returns {Promise<Array>}
 */
export async function fetchAllPages(fetchPage, take = MAX_TAKE) {
  const first = await fetchPage(0, take);
  const rows = first?.rows ?? [];
  const total = Number(first?.total) || 0;
  if (rows.length === 0 || rows.length >= total) return rows;

  // A server that caps the page size returns fewer rows than asked; step by what it returned.
  const step = Math.min(take, rows.length);
  const skips = [];
  for (let skip = rows.length; skip < total; skip += step) skips.push(skip);
  const rest = [];
  for (let i = 0; i < skips.length; i += PARALLEL_REQUESTS) {
    rest.push(...await Promise.all(skips.slice(i, i + PARALLEL_REQUESTS).map((skip) => fetchPage(skip, take))));
  }
  return rows.concat(...rest.map((page) => page?.rows ?? []));
}

export function pageParams(page, pageSize) {
  return { skip: Math.max(0, (page - 1) * pageSize), take: pageSize };
}
