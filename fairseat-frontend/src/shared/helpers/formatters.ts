/**
 * Shared formatting helpers.
 */

/**
 * Format a number as a localised currency string.
 * @example formatCurrency(65, 'USD') → '$65.00'
 */
export const formatCurrency = (
  amount: number,
  currency: string,
  locale = 'en-US',
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

/**
 * Format an ISO date string to a readable event date.
 * @example formatEventDate('2025-03-15T20:00:00Z') → 'Mar 15, 2025'
 */
export const formatEventDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-GB', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Convert seconds into a human-readable wait estimate.
 * @example formatWaitTime(130) → '~2 min'
 */
export const formatWaitTime = (seconds: number): string => {
  if (seconds < 60) return '< 1 min';
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  return remainingMins > 0 ? `~${hours}h ${remainingMins}m` : `~${hours}h`;
};

/**
 * Format a queue position number with locale commas.
 * @example formatPosition(10234) → '10,234'
 */
export const formatPosition = (position: number): string =>
  position.toLocaleString('en-US');

/**
 * Mask all but last 4 digits of a card number.
 * @example maskCardNumber('4242424242424242') → '**** **** **** 4242'
 */
export const maskCardNumber = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\s/g, '');
  const last4 = cleaned.slice(-4);
  return `**** **** **** ${last4}`;
};
