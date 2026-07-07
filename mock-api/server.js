/**
 * Flaky Orders API — intentionally imperfect mock backend.
 *
 * DO NOT read this file if you're the candidate and want the exercise
 * to feel like a real unknown API. Evaluators: behaviors are documented
 * inline and summarized in EVALUATOR_NOTES.md.
 */
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// ---- In-memory data -------------------------------------------------

const CUSTOMERS = [
  { id: "c1", name: "Aroha Ngata", email: "aroha@example.com" },
  { id: "c2", firstName: "Liam", lastName: "Chen", email: "liam@example.com" }, // inconsistent shape on purpose
  { id: "c3", name: "Priya Patel", email: "priya@example.com" },
  { id: "c4", firstName: "Marco", lastName: "Silva" }, // missing email on purpose
  { id: "c5", name: "Tane Williams", email: "tane@example.com" },
];

function makeOrders(count) {
  const statuses = ["pending", "shipped", "delivered", "cancelled"];
  const orders = [];
  for (let i = 1; i <= count; i++) {
    orders.push({
      id: `o${i}`,
      customerId: CUSTOMERS[i % CUSTOMERS.length].id,
      status: statuses[i % statuses.length],
      total: Math.round(Math.random() * 50000) / 100,
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    });
  }
  return orders;
}

const ORDERS = makeOrders(47);

// ---- Flakiness controls ---------------------------------------------

const requestLog = new Map(); // ip -> timestamps

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10000;
  const limit = 6;
  const timestamps = (requestLog.get(ip) || []).filter((t) => now - t < windowMs);
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return timestamps.length > limit;
}

function randomDelay() {
  // ~15% chance of a slow response (800ms - 3500ms), otherwise fast (50-200ms)
  const slow = Math.random() < 0.15;
  return slow
    ? 800 + Math.random() * 2700
    : 50 + Math.random() * 150;
}

function shouldFail() {
  // ~12% chance of a transient 500
  return Math.random() < 0.12;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---- Middleware: logging ---------------------------------------------

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ---- Routes -----------------------------------------------------------

app.get("/api/orders", async (req, res) => {
  const ip = req.ip;

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: "Too many requests. Slow down." });
  }

  await delay(randomDelay());

  if (shouldFail()) {
    return res.status(500).json({ error: "Internal server error" });
  }

  const page = parseInt(req.query.page || "1", 10);
  const limit = parseInt(req.query.limit || "10", 10);
  const start = (page - 1) * limit;
  const pageItems = ORDERS.slice(start, start + limit);

  // Pagination response shape alternates between two "versions" of the API
  // (simulating a backend that's mid-migration) — candidates should handle both.
  const legacyShape = page % 2 === 0;

  if (legacyShape) {
    return res.json({
      items: pageItems,
      meta: {
        currentPage: page,
        pageSize: limit,
        totalItems: ORDERS.length,
        totalPages: Math.ceil(ORDERS.length / limit),
      },
    });
  }

  return res.json({
    data: pageItems,
    page,
    perPage: limit,
    total: ORDERS.length,
    totalPages: Math.ceil(ORDERS.length / limit),
  });
});

app.get("/api/orders/:id", async (req, res) => {
  await delay(randomDelay());

  if (shouldFail()) {
    return res.status(500).json({ error: "Internal server error" });
  }

  const order = ORDERS.find((o) => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  // ~10% chance of returning a "stale" order missing fields, simulating
  // eventual consistency between services.
  if (Math.random() < 0.1) {
    const { total, ...stale } = order;
    return res.json(stale);
  }

  return res.json(order);
});

app.get("/api/customers/:id", async (req, res) => {
  await delay(randomDelay());

  if (shouldFail()) {
    return res.status(500).json({ error: "Internal server error" });
  }

  const customer = CUSTOMERS.find((c) => c.id === req.params.id);

  if (!customer) {
    return res.status(404).json({ error: "Customer not found" });
  }

  return res.json(customer);
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Flaky Orders API running on http://localhost:${PORT}`);
});
