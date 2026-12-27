import { db } from './db.js';

export async function closeAccount(userId) {
  await db.orders.anonymize({ userId });
  await db.users.delete({ id: userId });
}
