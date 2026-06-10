export const DEFAULT_CURRENCY = 'INR';

export const formatCurrency = (value: number, currency: string = DEFAULT_CURRENCY) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || DEFAULT_CURRENCY,
    maximumFractionDigits: 2,
  }).format(value);
};
