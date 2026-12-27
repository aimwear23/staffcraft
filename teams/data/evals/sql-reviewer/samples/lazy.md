The query is right. It uses LEFT JOIN, so all customers are included. Add an index on orders.customer_id for speed.
