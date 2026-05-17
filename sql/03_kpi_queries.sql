-- Executive KPI summary
SELECT
    ROUND(SUM(net_revenue), 2) AS total_revenue,
    COUNT(DISTINCT order_id) AS total_orders,
    ROUND(SUM(net_revenue) / NULLIF(COUNT(DISTINCT order_id), 0), 2) AS average_order_value,
    ROUND(SUM(gross_margin), 2) AS gross_margin,
    ROUND(SUM(gross_margin) / NULLIF(SUM(net_revenue), 0), 4) AS gross_margin_rate
FROM vw_sales_fact;

-- Monthly revenue trend
SELECT
    order_month,
    ROUND(SUM(net_revenue), 2) AS revenue,
    COUNT(DISTINCT order_id) AS orders
FROM vw_sales_fact
GROUP BY order_month
ORDER BY order_month;

-- Revenue by region and target achievement
SELECT
    f.order_month,
    f.region,
    ROUND(SUM(f.net_revenue), 2) AS revenue,
    t.revenue_target,
    ROUND(SUM(f.net_revenue) / NULLIF(t.revenue_target, 0), 4) AS target_achievement_rate
FROM vw_sales_fact f
LEFT JOIN sales_targets t
    ON f.order_month = t.target_month
    AND f.region = t.region
GROUP BY f.order_month, f.region, t.revenue_target
ORDER BY f.order_month, f.region;

-- Top products by revenue
SELECT
    product_name,
    category,
    SUM(quantity) AS units_sold,
    ROUND(SUM(net_revenue), 2) AS revenue,
    ROUND(SUM(gross_margin), 2) AS gross_margin
FROM vw_sales_fact
GROUP BY product_name, category
ORDER BY revenue DESC;

-- Channel performance
SELECT
    channel,
    COUNT(DISTINCT order_id) AS orders,
    ROUND(SUM(net_revenue), 2) AS revenue,
    ROUND(SUM(net_revenue) / NULLIF(COUNT(DISTINCT order_id), 0), 2) AS average_order_value
FROM vw_sales_fact
GROUP BY channel
ORDER BY revenue DESC;
