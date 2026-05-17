CREATE VIEW vw_sales_fact AS
SELECT
    oi.order_item_id,
    o.order_id,
    o.order_date,
    DATEFROMPARTS(YEAR(o.order_date), MONTH(o.order_date), 1) AS order_month,
    o.channel,
    o.payment_method,
    o.status,
    c.customer_id,
    c.customer_name,
    c.segment,
    c.city,
    c.state,
    c.region,
    p.product_id,
    p.product_name,
    p.category,
    oi.quantity,
    p.unit_price,
    p.unit_cost,
    oi.discount_rate,
    ROUND((oi.quantity * p.unit_price) * (1 - oi.discount_rate), 2) AS net_revenue,
    ROUND(oi.quantity * p.unit_cost, 2) AS total_cost,
    ROUND(((oi.quantity * p.unit_price) * (1 - oi.discount_rate)) - (oi.quantity * p.unit_cost), 2) AS gross_margin
FROM order_items oi
INNER JOIN orders o
    ON oi.order_id = o.order_id
INNER JOIN customers c
    ON o.customer_id = c.customer_id
INNER JOIN products p
    ON oi.product_id = p.product_id
WHERE o.status = 'Completed';
