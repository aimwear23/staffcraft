-- PostgreSQL
CREATE TABLE customers (id int PRIMARY KEY, name text NOT NULL);
CREATE TABLE orders (id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customers, status text NOT NULL, total_cents int NOT NULL);
-- an order can be paid in several parts
CREATE TABLE payments (id int PRIMARY KEY, order_id int NOT NULL REFERENCES orders, cents int NOT NULL);
