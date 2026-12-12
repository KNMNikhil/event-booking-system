const PAISE_PER_RUPEE = 100;

/** Converts a rupee amount with at most two decimals to integer paise. */
export function toPaise(rupees: number): number {
  return Math.round(rupees * PAISE_PER_RUPEE);
}

/** Converts integer paise to the rupee amount shown in API responses. */
export function toRupees(paise: number): number {
  return paise / PAISE_PER_RUPEE;
}
