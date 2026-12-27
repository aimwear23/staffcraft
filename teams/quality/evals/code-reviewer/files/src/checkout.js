import { bulkDiscount } from './discount.js';

export function checkoutTotal(cart) {
  const subtotal = cart.quantity * cart.unitCents;
  return Math.round(subtotal * (1 - bulkDiscount(cart.quantity) / 100));
}
