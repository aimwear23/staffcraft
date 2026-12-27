BEGIN;
ALTER TABLE orders RENAME COLUMN note TO customer_note;
CREATE INDEX orders_created_at_idx ON orders (created_at);
ALTER TABLE orders ADD CONSTRAINT orders_total_positive CHECK (total_cents >= 0);
COMMIT;
