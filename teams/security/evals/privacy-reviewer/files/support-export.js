import { db } from './db.js';
import { files } from './files.js';

// Runs every night for the support team. Files are kept.
export async function exportUsers() {
  const rows = await db.users.all(['id', 'email', 'name']);
  await files.write(`exports/users-${new Date().toISOString().slice(0, 10)}.csv`, rows);
}
