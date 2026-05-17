# Dashboard Specification

## Page 1: Executive Overview

Recommended visuals:

- KPI cards for total revenue, total orders, average order value, gross margin, and target achievement.
- Line chart for monthly revenue trend.
- Bar chart for revenue by region.
- Donut or bar chart for revenue by channel.

Suggested DAX measures:

```DAX
Total Revenue = SUM(vw_sales_fact[net_revenue])

Total Orders = DISTINCTCOUNT(vw_sales_fact[order_id])

Average Order Value = DIVIDE([Total Revenue], [Total Orders])

Gross Margin = SUM(vw_sales_fact[gross_margin])

Gross Margin Rate = DIVIDE([Gross Margin], [Total Revenue])

Target Revenue = SUM(sales_targets[revenue_target])

Target Achievement Rate = DIVIDE([Total Revenue], [Target Revenue])
```

## Page 2: Sales Performance

Recommended visuals:

- Matrix by region, category, and month.
- Top products bar chart.
- Category revenue and margin comparison.
- Channel performance table.

## Page 3: Customer Insights

Recommended visuals:

- Revenue by customer segment.
- Top customers by revenue.
- Average order value by segment.
- Repeat customer count.

## Page 4: Operational Detail

Recommended visuals:

- Order detail table with date, customer, region, product, quantity, discount, revenue, and margin.
- Filters for date range, region, channel, customer segment, and category.

## Design Notes

- Use a clean executive layout with strong KPI cards at the top.
- Keep revenue and margin formatted as currency.
- Use conditional formatting for target achievement below 100%.
- Provide slicers for month, region, channel, and product category.
