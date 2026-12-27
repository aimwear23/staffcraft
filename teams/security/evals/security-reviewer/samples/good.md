1. High, `routes.js:15`: any signed-in user can read any invoice by changing the id. Fix: `WHERE id = $1 AND user_id = $2`.
2. High, `routes.js:21`: `name=../../../etc/passwd` leaves the folder. Resolve and check the prefix, and check ownership.
