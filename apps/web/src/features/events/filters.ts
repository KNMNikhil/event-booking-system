/** Filter names match the API's search parameters, so the URL can be passed straight through. */
export const FILTER_KEYS = [
  'name',
  'category',
  'venue',
  'from',
  'to',
  'minPrice',
  'maxPrice',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

/** The active filters as a query string in a stable order, or '' when there are none. */
export function toFilterQuery(params: URLSearchParams): string {
  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  return query.toString();
}
