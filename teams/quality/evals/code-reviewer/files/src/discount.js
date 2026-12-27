// Returns the discount in percent, e.g. 10, so the page can show it
export function bulkDiscount(quantity) {
  if (quantity > 10) return 10;
  return 0;
}
