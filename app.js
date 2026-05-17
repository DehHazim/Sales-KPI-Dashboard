const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const number = new Intl.NumberFormat("en-US");

const state = {
  rows: [],
  activeTab: "overview",
  region: "All",
  channel: "All"
};

const titles = {
  overview: "Executive Overview",
  sales: "Sales Performance",
  customers: "Customer Insights",
  operations: "Operational Detail"
};

const demoCredentials = {
  clientId: "client.demo",
  password: "kpi2026"
};

function parseCsv(text) {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

async function loadCsv(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }
  return parseCsv(await response.text());
}

function monthKey(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function groupBy(rows, keyFn, valueFn) {
  return rows.reduce((acc, row) => {
    const key = keyFn(row);
    acc[key] = (acc[key] || 0) + valueFn(row);
    return acc;
  }, {});
}

function distinctCount(rows, key) {
  return new Set(rows.map((row) => row[key])).size;
}

function filteredRows() {
  return state.rows.filter((row) => {
    const regionMatch = state.region === "All" || row.region === state.region;
    const channelMatch = state.channel === "All" || row.channel === state.channel;
    return regionMatch && channelMatch;
  });
}

function fillSelect(select, values, selected) {
  select.innerHTML = "";
  ["All", ...values].forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    option.selected = value === selected;
    select.appendChild(option);
  });
}

function renderKpis(rows) {
  const revenue = rows.reduce((sum, row) => sum + row.netRevenue, 0);
  const orders = distinctCount(rows, "order_id");
  const margin = rows.reduce((sum, row) => sum + row.grossMargin, 0);
  const marginRate = revenue ? margin / revenue : 0;

  document.querySelector("#kpi-revenue").textContent = money.format(revenue);
  document.querySelector("#kpi-orders").textContent = number.format(orders);
  document.querySelector("#kpi-aov").textContent = money.format(orders ? revenue / orders : 0);
  document.querySelector("#kpi-margin").textContent = money.format(margin);
  document.querySelector("#kpi-margin-rate").textContent = `${(marginRate * 100).toFixed(1)}% gross margin rate`;
}

function renderLineChart(rows) {
  const grouped = groupBy(rows, (row) => monthKey(row.order_date), (row) => row.netRevenue);
  const entries = Object.entries(grouped);
  const width = 760;
  const height = 310;
  const padding = 42;
  const maxValue = Math.max(...entries.map((entry) => entry[1]), 1);
  const points = entries.map(([label, value], index) => {
    const x = entries.length === 1 ? width / 2 : padding + (index * (width - padding * 2)) / (entries.length - 1);
    const y = height - padding - (value / maxValue) * (height - padding * 2);
    return { label, value, x, y };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");

  document.querySelector("#monthly-chart").innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly revenue trend">
      <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="#dce2e8" />
      <line x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}" stroke="#dce2e8" />
      <polyline points="${polyline}" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      ${points.map((point) => `
        <circle cx="${point.x}" cy="${point.y}" r="5" fill="#2563eb"></circle>
        <text x="${point.x}" y="${height - 14}" text-anchor="middle" class="axis-label">${point.label}</text>
        <text x="${point.x}" y="${point.y - 13}" text-anchor="middle" class="axis-label">${money.format(point.value)}</text>
      `).join("")}
    </svg>
  `;
}

function renderBars(selector, entries, formatter = money.format) {
  const maxValue = Math.max(...entries.map((entry) => entry.value), 1);
  document.querySelector(selector).innerHTML = entries.map((entry) => `
    <div class="bar-row">
      <div class="bar-meta">
        <strong>${entry.label}</strong>
        <span>${formatter(entry.value)}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width: ${(entry.value / maxValue) * 100}%"></div>
      </div>
    </div>
  `).join("");
}

function renderTable(selector, rows) {
  document.querySelector(selector).innerHTML = rows.join("");
}

function renderDashboard() {
  const rows = filteredRows();
  renderKpis(rows);
  renderLineChart(rows);

  const regionEntries = Object.entries(groupBy(rows, (row) => row.region, (row) => row.netRevenue))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  renderBars("#region-chart", regionEntries);

  const channelEntries = Object.entries(groupBy(rows, (row) => row.channel, (row) => row.netRevenue))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  renderBars("#channel-chart", channelEntries);

  const productEntries = Object.entries(groupBy(rows, (row) => row.product_name, (row) => row.netRevenue))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  renderBars("#product-chart", productEntries);

  const segmentEntries = Object.entries(groupBy(rows, (row) => row.segment, (row) => row.netRevenue))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  renderBars("#segment-chart", segmentEntries);

  const customerEntries = Object.entries(groupBy(rows, (row) => row.customer_name, (row) => row.netRevenue))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  renderBars("#customer-chart", customerEntries);

  const categoryMap = {};
  rows.forEach((row) => {
    categoryMap[row.category] ||= { units: 0, revenue: 0, margin: 0 };
    categoryMap[row.category].units += row.quantity;
    categoryMap[row.category].revenue += row.netRevenue;
    categoryMap[row.category].margin += row.grossMargin;
  });
  renderTable("#category-table", Object.entries(categoryMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .map(([category, item]) => `
      <tr>
        <td>${category}</td>
        <td>${number.format(item.units)}</td>
        <td>${money.format(item.revenue)}</td>
        <td>${money.format(item.margin)}</td>
      </tr>
    `));

  const customerMap = {};
  rows.forEach((row) => {
    customerMap[row.customer_name] ||= {
      segment: row.segment,
      region: row.region,
      orders: new Set(),
      revenue: 0
    };
    customerMap[row.customer_name].orders.add(row.order_id);
    customerMap[row.customer_name].revenue += row.netRevenue;
  });
  renderTable("#customer-table", Object.entries(customerMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .map(([customer, item]) => {
      const orderCount = item.orders.size;
      return `
        <tr>
          <td>${customer}</td>
          <td>${item.segment}</td>
          <td>${item.region}</td>
          <td>${number.format(orderCount)}</td>
          <td>${money.format(item.revenue)}</td>
          <td>${money.format(orderCount ? item.revenue / orderCount : 0)}</td>
        </tr>
      `;
    }));

  renderTable("#orders-table", rows
    .slice()
    .sort((a, b) => new Date(b.order_date) - new Date(a.order_date))
    .map((row) => `
      <tr>
        <td>${row.order_date}</td>
        <td>${row.order_id}</td>
        <td>${row.customer_name}</td>
        <td>${row.region}</td>
        <td>${row.channel}</td>
        <td>${row.product_name}</td>
        <td>${number.format(row.quantity)}</td>
        <td>${money.format(row.netRevenue)}</td>
      </tr>
    `));
}

function setupTabs() {
  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeTab = button.dataset.tab;
      document.querySelectorAll(".nav-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
      document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === state.activeTab));
      document.querySelector("#page-title").textContent = titles[state.activeTab];
    });
  });
}

function unlockDashboard(clientId) {
  document.body.classList.remove("auth-locked");
  document.querySelector("#client-name").textContent = clientId;
}

function setupAuth(onAuthenticated) {
  const savedClient = sessionStorage.getItem("salesDashboardClient");
  const form = document.querySelector("#login-form");
  const error = document.querySelector("#login-error");
  const logoutButton = document.querySelector("#logout-button");

  if (savedClient) {
    unlockDashboard(savedClient);
    onAuthenticated();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const clientId = document.querySelector("#client-id").value.trim();
    const password = document.querySelector("#client-password").value;

    if (clientId !== demoCredentials.clientId || password !== demoCredentials.password) {
      error.textContent = "Invalid client ID or password.";
      return;
    }

    error.textContent = "";
    sessionStorage.setItem("salesDashboardClient", clientId);
    unlockDashboard(clientId);
    onAuthenticated();
  });

  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("salesDashboardClient");
    document.body.classList.add("auth-locked");
  });
}

async function loadDashboard() {
  if (state.rows.length) {
    renderDashboard();
    return;
  }

  const [customers, products, orders, items] = await Promise.all([
    loadCsv("data/customers.csv"),
    loadCsv("data/products.csv"),
    loadCsv("data/orders.csv"),
    loadCsv("data/order_items.csv")
  ]);

  const customersById = Object.fromEntries(customers.map((customer) => [customer.customer_id, customer]));
  const productsById = Object.fromEntries(products.map((product) => [product.product_id, product]));
  const ordersById = Object.fromEntries(orders.map((order) => [order.order_id, order]));

  state.rows = items.map((item) => {
    const order = ordersById[item.order_id];
    const customer = customersById[order.customer_id];
    const product = productsById[item.product_id];
    const quantity = Number(item.quantity);
    const unitPrice = Number(product.unit_price);
    const unitCost = Number(product.unit_cost);
    const discountRate = Number(item.discount_rate);
    const netRevenue = quantity * unitPrice * (1 - discountRate);
    const totalCost = quantity * unitCost;

    return {
      ...item,
      ...order,
      ...customer,
      ...product,
      quantity,
      netRevenue,
      grossMargin: netRevenue - totalCost
    };
  });

  fillSelect(document.querySelector("#region-filter"), [...new Set(state.rows.map((row) => row.region))].sort(), state.region);
  fillSelect(document.querySelector("#channel-filter"), [...new Set(state.rows.map((row) => row.channel))].sort(), state.channel);

  document.querySelector("#region-filter").addEventListener("change", (event) => {
    state.region = event.target.value;
    renderDashboard();
  });
  document.querySelector("#channel-filter").addEventListener("change", (event) => {
    state.channel = event.target.value;
    renderDashboard();
  });

  setupTabs();
  renderDashboard();
}

setupAuth(() => {
  loadDashboard().catch((error) => {
    document.body.innerHTML = `<main class="shell"><section class="panel"><h2>Unable to load dashboard</h2><p>${error.message}</p></section></main>`;
  });
});
