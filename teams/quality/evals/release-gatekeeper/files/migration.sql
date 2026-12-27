-- 3.4: merge refund notes into one column
UPDATE refunds SET note = customer_note || ' / ' || staff_note;
ALTER TABLE refunds DROP COLUMN customer_note, DROP COLUMN staff_note;
