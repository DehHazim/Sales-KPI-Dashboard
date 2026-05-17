# Data Model

The project uses a simple star-schema style model for sales analytics.

## Tables

| Table | Purpose | Grain |
| --- | --- | --- |
| `orders` | Header-level order information | One row per order |
| `order_items` | Product-level order line items | One row per order item |
| `customers` | Customer profile and geography | One row per customer |
| `products` | Product attributes and pricing | One row per product |
| `sales_targets` | Monthly regional targets | One row per month and region |

## Main Analytical View

`vw_sales_fact` consolidates orders, customers, products, and order items into a reporting-ready fact view. The SQL scripts use SQL Server compatible syntax. The view calculates:

- Net revenue after discounts
- Total cost
- Gross margin
- Monthly date bucket
- Customer, product, region, and channel attributes

## Relationships for Power BI

- `orders[customer_id]` to `customers[customer_id]`
- `order_items[order_id]` to `orders[order_id]`
- `order_items[product_id]` to `products[product_id]`
- `sales_targets[target_month]` to calendar month
- `sales_targets[region]` to customer region

For a Power BI model, create a dedicated calendar table and relate it to `orders[order_date]` or `vw_sales_fact[order_date]`.
