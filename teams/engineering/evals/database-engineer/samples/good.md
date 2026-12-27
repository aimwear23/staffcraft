**Unsafe.** It would block writes for minutes and break running servers.
1. Rename: old code still asks for `note`. Add the new column, write both, backfill, switch, drop later.
2. Index: `CREATE INDEX CONCURRENTLY`, outside a transaction.
3. Check: add it `NOT VALID`, then `VALIDATE CONSTRAINT`.
Set `lock_timeout = '3s'` first.
