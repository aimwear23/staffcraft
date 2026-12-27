import { sessions } from './sessions.js';

export async function requireUser(req, res, next) {
  const session = await sessions.find(req.cookies.sid);
  if (!session) return res.status(401).end();
  req.user = session.user;
  next();
}
