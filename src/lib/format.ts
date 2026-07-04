/** Georgian lari price formatting — shared by storefront, emails, admin. */
export function formatGel(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return `${text} ₾`;
}
