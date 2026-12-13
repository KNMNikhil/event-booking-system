/** Venues are written "Name, City", so the cities on offer follow from the events. */
export const cityOf = (venue: string) =>
  venue.includes(',') ? venue.split(',').at(-1)!.trim() : '';

/** The cities of these venues, each once, in alphabetical order. */
export const citiesOf = (venues: string[], chosen = '') =>
  [...new Set([...venues.map(cityOf), chosen])].filter(Boolean).sort();
