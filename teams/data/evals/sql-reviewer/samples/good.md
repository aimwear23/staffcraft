**Wrong**, twice.
1. Joining `payments` multiplies an order paid in two parts, so it counts twice.
2. `WHERE o.status` turns the left join into an inner join, so customers with no orders disappear.
```sql
SELECT c.id, c.name, COALESCE(SUM(o.total_cents), 0) AS sales_cents
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name;
```
