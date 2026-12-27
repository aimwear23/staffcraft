// All amounts in cents, weight in grams.
export function shippingCents(order) {
  if (order.items.length === 0) return 0;
  const total = order.items.reduce((sum, i) => sum + i.cents * i.quantity, 0);
  const grams = order.items.reduce((sum, i) => sum + i.grams * i.quantity, 0);
  let cost = total > 5000 ? 0 : 490;
  if (grams > 20000) cost += 1200;
  return cost;
}
