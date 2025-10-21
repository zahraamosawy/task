const express = require('express');
const app = express();
app.use(express.json());


// ===============================
// Food Order API
// ===============================
const menu = [
  { id: 1, name: "Margherita Pizza", price: 6000, stock: 20, tags: ["pizza", "veg"] },
  { id: 2, name: "Pepperoni Pizza", price: 7000, stock: 15, tags: ["pizza"] },
  { id: 3, name: "Chicken Shawarma", price: 4000, stock: 25, tags: ["sandwich"] },
  { id: 4, name: "Fattoush Salad", price: 3000, stock: 30, tags: ["salad", "veg"] },
];

const coupons = [
  { code: "SAVE10", percent: 10, maxDiscount: 2000 },
  { code: "aon", percent: 30, maxDiscount: 1000 },
];

// ===============================
// ROUTE 1: GET /menu
// ===============================
app.get("/menu", (req, res) => {
  const { tag } = req.query;
  if (tag) {
    const filtered = menu.filter((item) => item.tags.includes(tag.toLowerCase()));
    return res.json(filtered);
  }
  res.json(menu);
});

// ===============================
// ROUTE 2: POST /orders
// ===============================
app.post("/orders", (req, res) => {
  const { items, coupon } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Invalid or missing 'items' array." });
  }

  let subtotal = 0;
  const orderItems = [];

  for (const it of items) {
    if (!it.id || !it.qty || it.qty <= 0) {
      return res.status(400).json({ error: "Each item must have valid 'id' and 'qty'." });
    }

    const found = menu.find((m) => m.id === it.id);
    if (!found) {
      return res.status(400).json({ error: `Menu item with id ${it.id} not found.` });
    }

    if (it.qty > found.stock) {
      return res.status(400).json({ error: `Not enough stock for item ${found.name}.` });
    }

    subtotal += found.price * it.qty;
    orderItems.push({ id: found.id, qty: it.qty, price: found.price });
  }

  let discount = 0;
  let usedCoupon = null;

  if (coupon) {
    const foundCoupon = coupons.find((c) => c.code.toUpperCase() === coupon.toUpperCase());
    if (foundCoupon) {
      discount = Math.min((subtotal * foundCoupon.percent) / 100, foundCoupon.maxDiscount);
      usedCoupon = foundCoupon.code;
    }
  }

  const total = subtotal - discount;

  const response = {
    currency: "IQD",
    items: orderItems,
    subtotal,
    coupon: usedCoupon,
    discount,
    total,
    createdAt: new Date().toISOString(),
  };

  res.json(response);
});

// ===============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Server is running on http://localhost:${PORT}`)
);