import path from 'node:path';
import { Router } from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

export const routes = Router();
const FILES = '/srv/app/invoices';

routes.get('/invoices', requireUser, async (req, res) => {
  const rows = await db.query('SELECT id, total FROM invoices WHERE user_id = $1', [req.user.id]);
  res.json(rows);
});

routes.get('/invoices/:id', requireUser, async (req, res) => {
  const [row] = await db.query('SELECT * FROM invoices WHERE id = $1', [req.params.id]);
  if (!row) return res.status(404).end();
  res.json(row);
});

routes.get('/invoice-file', requireUser, (req, res) => {
  res.sendFile(path.join(FILES, String(req.query.name)));
});
