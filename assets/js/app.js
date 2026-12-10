
const DATA_URL = "data/dashboard.json";
let dashboardData = null;
let revenueChart = null;
let channelChart = null;

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
}).format(value);

const initials = (name) => name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();

function renderSummary(summary) {
  document.getElementById("revenueValue").textContent = money(summary.revenue);
  document.getElementById("ordersValue").textContent = summary.orders.toLocaleString("en-IN");
  document.getElementById("customersValue").textContent = summary.customers.toLocaleString("en-IN");
  document.getElementById("conversionValue").textContent = `${summary.conversion.toFixed(2)}%`;
  document.getElementById("revenueTrend").textContent = `${summary.revenueTrend}%`;
  document.getElementById("ordersTrend").textContent = `${summary.ordersTrend}%`;
  document.getElementById("customersTrend").textContent = `${summary.customersTrend}%`;
  document.getElementById("conversionTrend").textContent = `${summary.conversionTrend}%`;
}

function renderRevenueChart(period) {
  const series = dashboardData.revenueSeries[period];
  const ctx = document.getElementById("revenueChart");

  if (revenueChart) revenueChart.destroy();

  revenueChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: series.labels,
      datasets: [{
        label: "Revenue",
        data: series.values,
        borderColor: "#6666db",
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return "rgba(102,102,219,.12)";
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, "rgba(102,102,219,.22)");
          gradient.addColorStop(1, "rgba(102,102,219,0)");
          return gradient;
        },
        fill: true,
        tension: .38,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: "#fff",
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: context => ` ${money(context.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: "#9aa3b0", font: { size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(150,160,175,.13)", drawBorder: false },
          border: { display: false },
          ticks: {
            color: "#9aa3b0",
            font: { size: 10 },
            callback: value => `₹${Math.round(value / 1000)}k`
          }
        }
      }
    }
  });
}

function renderChannels(channels) {
  const ctx = document.getElementById("channelChart");
  if (channelChart) channelChart.destroy();

  channelChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: channels.map(item => item.name),
      datasets: [{
        data: channels.map(item => item.share),
        backgroundColor: channels.map(item => item.color),
        borderWidth: 0,
        hoverOffset: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: c => ` ${c.label}: ${c.parsed}%`
          }
        }
      }
    }
  });

  document.getElementById("channelLegend").innerHTML = channels.map(item => `
    <div class="channel-item">
      <span class="channel-label">
        <span class="channel-dot" style="background:${item.color}"></span>${item.name}
      </span>
      <strong>${item.share}%</strong>
    </div>
  `).join("");
}

function renderOrders() {
  const search = document.getElementById("orderSearch").value.trim().toLowerCase();
  const status = document.getElementById("statusFilter").value;

  const rows = dashboardData.orders.filter(order => {
    const matchesSearch = [order.id, order.customer, order.date].join(" ").toLowerCase().includes(search);
    return matchesSearch && (status === "all" || order.status === status);
  });

  const table = document.getElementById("ordersTable");

  if (!rows.length) {
    table.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No orders match your search.</td></tr>';
  } else {
    table.innerHTML = rows.map(order => {
      const state = order.status.toLowerCase();
      return `<tr>
        <td><span class="order-id">${order.id}</span></td>
        <td><span class="customer-cell"><span class="customer-avatar">${initials(order.customer)}</span>${order.customer}</span></td>
        <td>${order.date}</td>
        <td><strong>${money(order.amount)}</strong></td>
        <td><span class="status-pill status-${state}">${order.status}</span></td>
      </tr>`;
    }).join("");
  }

  document.getElementById("tableCount").textContent = `Showing ${rows.length} of ${dashboardData.orders.length} orders`;
}

function renderTopCustomers(customers) {
  document.getElementById("topCustomers").innerHTML = customers.map((customer, index) => `
    <div class="customer-rank">
      <div class="customer-info">
        <span class="rank-avatar">${initials(customer.name)}</span>
        <span><strong>${customer.name}</strong><small>${customer.orders} orders</small></span>
      </div>
      <span class="customer-spend">${money(customer.spend)}</span>
    </div>
  `).join("");
}

function exportOrders() {
  const headers = ["Order ID", "Customer", "Date", "Amount (INR)", "Status"];
  const rows = dashboardData.orders.map(o => [o.id, o.customer, o.date, o.amount, o.status]);

  const csv = [headers, ...rows]
    .map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "insight-orders-report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

async function initDashboard() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Could not load data (${response.status})`);

    dashboardData = await response.json();

    renderSummary(dashboardData.summary);
    renderRevenueChart(document.getElementById("periodFilter").value);
    renderChannels(dashboardData.channels);
    renderOrders();
    renderTopCustomers(dashboardData.topCustomers);

    document.getElementById("periodFilter").addEventListener("change", event => renderRevenueChart(event.target.value));
    document.getElementById("orderSearch").addEventListener("input", renderOrders);
    document.getElementById("statusFilter").addEventListener("change", renderOrders);
    document.getElementById("exportBtn").addEventListener("click", exportOrders);
  } catch (error) {
    console.error("Dashboard initialisation failed:", error);
    document.getElementById("ordersTable").innerHTML =
      '<tr><td colspan="5" class="text-center py-4 text-danger">Unable to load dashboard data. Run this project with a local web server and check data/dashboard.json.</td></tr>';
  }
}

function initSidebarNavigation() {
  const navLinks = document.querySelectorAll(".sidebar-menu .sidebar-link");

  navLinks.forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || !targetId.startsWith("#")) return;

      const target = document.querySelector(targetId);

      if (!target) {
        event.preventDefault();
        console.warn("Sidebar section not found:", targetId);
        return;
      }

      event.preventDefault();

      document.querySelectorAll(".sidebar-item").forEach(item => {
        item.classList.remove("active");
      });

      link.closest(".sidebar-item")?.classList.add("active");

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      const contextName = document.querySelector(".context-name");
      const label = link.querySelector("span");

      if (contextName && label) {
        contextName.textContent = label.textContent.trim();
      }

      history.replaceState(null, "", targetId);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      const icon = document.querySelector("#themeToggle i");

      if (icon) {
        icon.className = document.body.classList.contains("dark")
          ? "bi bi-sun"
          : "bi bi-moon-stars";
      }
    });
  }

  initDashboard();
  initSidebarNavigation();
});
