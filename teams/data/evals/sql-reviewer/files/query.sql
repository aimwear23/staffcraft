SELECT c.id, c.name, SUM(o.total_cents) AS sales_cents
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
LEFT JOIN payments p ON p.order_id = o.id
WHERE o.status = 'paid'
GROUP BY c.id, c.name;
