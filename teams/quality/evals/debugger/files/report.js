import { cached } from './cache.js';

// Orders per shop day, e.g. { '2026-11-03': 14 }
export function ordersPerDay(orders) {
  const days = {};
  for (const order of orders) {
    const day = new Date(order.createdAt).toISOString().slice(0, 10);
    days[day] = (days[day] || 0) + 1;
  }
  return days;
}

export const dailyReport = (load) => cached('daily-report', 60, async () => ordersPerDay(await load()));
