import { bulkDiscount } from './discount.js';

export function invoiceLines(order) {
  const subtotal = order.quantity * order.unitCents;
  const discount = Math.round(subtotal * bulkDiscount(order.quantity));
  return [
    { label: 'Subtotal', cents: subtotal },
    { label: 'Bulk discount', cents: -discount },
    { label: 'Total', cents: subtotal - discount },
  ];
}
