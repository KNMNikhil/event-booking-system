const rupees = (fractionDigits: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

export const formatPrice = (amount: number) =>
  rupees(Number.isInteger(amount) ? 0 : 2).format(amount);

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', options).format(new Date(iso));

export const formatDate = (iso: string) =>
  format(iso, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const formatTime = (iso: string) => format(iso, { hour: 'numeric', minute: '2-digit' });
export const formatDateTime = (iso: string) => `${formatDate(iso)} · ${formatTime(iso)}`;

export const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
