/* ================================================================
   Customer (QR table) API – public, no login.
   A customer is identified by the table QR code they scanned, and
   each placed order returns a secret accessToken that the customer's
   device uses to track it and leave feedback.
================================================================ */
import crypto from "crypto";
import mongoose from "mongoose";
import Table from "../models/Table.js";
import Shop from "../models/Shop.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Feedback from "../models/Feedback.js";

export const TAX_RATE = 0.05;
const WAITER_COOLDOWN_MS = 60 * 1000;
const MAX_QTY = 50;
export const ITEM_NOTE_MAX = 150; // Figma C-04: "162 of 150 characters"
const FEEDBACK_TAGS = ["Taste", "Presentation", "Speed", "Friendly staff", "Value for money"];

const loadTable = async (qrCode) => {
  const table = await Table.findOne({ qrCode });
  if (!table) return { error: [404, "This QR code is not linked to any table."] };
  const shop = await Shop.findById(table.shopId);
  if (!shop) return { error: [404, "This restaurant no longer exists."] };
  if (shop.status !== "active") return { error: [403, "This restaurant is not accepting orders right now."] };
  return { table, shop };
};

const publicOrder = (order, shopName) => ({
  _id: order._id,
  orderNumber: order.orderNumber,
  status: order.status,
  items: order.items,
  notes: order.notes,
  subtotal: order.subtotal ?? order.totalAmount,
  tax: order.tax ?? 0,
  totalAmount: order.totalAmount,
  tableNo: order.tableNo,
  shopName,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

/* GET /api/customer/table/:qrCode  → table + shop + menu + trending */
export const getTableSession = async (req, res) => {
  try {
    const { table, shop, error } = await loadTable(req.params.qrCode);
    if (error) return res.status(error[0]).json({ msg: error[1] });

    const menu = await Product.find({ shopId: shop._id, isAvailable: true }).sort({ category: 1, name: 1 });

    // Trending = most ordered available dishes in the last 30 days
    const since = new Date(Date.now() - 30 * 864e5);
    const top = await Order.aggregate([
      { $match: { shopId: shop._id, status: { $ne: "cancelled" }, createdAt: { $gte: since } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.productId", qty: { $sum: "$items.quantity" } } },
      { $sort: { qty: -1 } },
      { $limit: 10 },
    ]);
    const available = new Set(menu.map((p) => String(p._id)));
    let trendingIds = top.map((t) => String(t._id)).filter((id) => available.has(id)).slice(0, 5);
    if (trendingIds.length === 0) trendingIds = menu.slice(0, 4).map((p) => String(p._id));

    res.json({
      table: { _id: table._id, name: table.name, tableNumber: table.tableNumber, qrCode: table.qrCode, shortCode: table.shortCode },
      shop: {
        _id: shop._id,
        name: shop.name,
        address: shop.address,
        description: shop.description,
        openingTime: shop.openingTime,
        closingTime: shop.closingTime,
      },
      taxRate: TAX_RATE,
      menu,
      trendingIds,
    });
  } catch (error) {
    console.error("Table Session Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* GET /api/customer/code/:code  → the table's QR id, for customers who type
   the 6-character code printed under the QR instead of scanning it. */
export const findTableByCode = async (req, res) => {
  try {
    const code = String(req.params.code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 6) return res.status(400).json({ msg: "Table codes have 6 characters." });
    const table = await Table.findOne({ shortCode: code }).select("qrCode");
    if (!table) return res.status(404).json({ msg: "No table has this code. Check the code printed under the QR." });
    res.json({ qrCode: table.qrCode });
  } catch (error) {
    console.error("Find Table By Code Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* POST /api/customer/table/:qrCode/call-waiter */
export const callWaiter = async (req, res) => {
  try {
    const { table, error } = await loadTable(req.params.qrCode);
    if (error) return res.status(error[0]).json({ msg: error[1] });

    const recentlyCalled = table.waiterCalledAt && Date.now() - table.waiterCalledAt.getTime() < WAITER_COOLDOWN_MS;
    if (!recentlyCalled) {
      table.waiterCalledAt = new Date();
      await table.save();
    }
    res.json({ msg: "A waiter has been notified", waiterCalledAt: table.waiterCalledAt });
  } catch (error) {
    console.error("Call Waiter Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* POST /api/customer/table/:qrCode/orders
   body: { items: [{ productId, quantity, notes? }], notes?, customerPhone? } */
export const placeOrder = async (req, res) => {
  try {
    const { table, shop, error } = await loadTable(req.params.qrCode);
    if (error) return res.status(error[0]).json({ msg: error[1] });

    const { items, notes, customerPhone } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ msg: "Your cart is empty." });
    }
    if (items.length > 100) {
      return res.status(400).json({ msg: "Too many items in one order." });
    }

    const ids = items.map((i) => i.productId).filter((id) => mongoose.isValidObjectId(id));
    const products = await Product.find({ _id: { $in: ids }, shopId: shop._id });
    const byId = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    for (const item of items) {
      const product = byId.get(String(item.productId));
      const quantity = Number(item.quantity);
      if (!product) {
        return res.status(400).json({ msg: "An item in your cart is no longer on the menu. Please review your cart." });
      }
      if (!product.isAvailable) {
        return res.status(400).json({ msg: `${product.name} is currently unavailable. Please remove it from your cart.` });
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
        return res.status(400).json({ msg: `Invalid quantity for ${product.name}.` });
      }
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity,
        isVeg: product.isVeg,
        notes: typeof item.notes === "string" ? item.notes.trim().slice(0, ITEM_NOTE_MAX) || undefined : undefined,
      });
    }

    const cents = (n) => Math.round(n * 100) / 100;
    const subtotal = cents(orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0));
    const tax = cents(subtotal * TAX_RATE);
    const accessToken = crypto.randomBytes(24).toString("hex");

    const order = await Order.create({
      shopId: shop._id,
      tableId: table._id,
      tableNo: String(table.tableNumber),
      items: orderItems,
      notes: typeof notes === "string" ? notes.trim().slice(0, 500) || undefined : undefined,
      customerPhone: typeof customerPhone === "string" && customerPhone.trim() ? customerPhone.trim() : undefined,
      subtotal,
      tax,
      totalAmount: cents(subtotal + tax),
      orderSource: "qr",
      status: "pending",
      paymentStatus: "pending",
      accessToken,
    });

    res.status(201).json({
      msg: "Order placed",
      accessToken,
      order: publicOrder(order, shop.name),
    });
  } catch (error) {
    console.error("Place Order Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

const loadOwnOrder = async (req) => {
  const { orderId } = req.params;
  const token = req.get("x-order-token") || req.query.token;
  if (!mongoose.isValidObjectId(orderId) || !token) return null;
  const order = await Order.findById(orderId).select("+accessToken");
  if (!order || !order.accessToken) return null;
  const a = Buffer.from(order.accessToken);
  const b = Buffer.from(String(token));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return order;
};

/* GET /api/customer/orders/:orderId   (header x-order-token) */
export const trackOrder = async (req, res) => {
  try {
    const order = await loadOwnOrder(req);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    const [shop, feedback] = await Promise.all([
      Shop.findById(order.shopId).select("name"),
      Feedback.exists({ orderId: order._id }),
    ]);
    res.json({ ...publicOrder(order, shop?.name), feedbackGiven: Boolean(feedback) });
  } catch (error) {
    console.error("Track Order Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* POST /api/customer/orders/:orderId/feedback   (header x-order-token) */
export const submitOrderFeedback = async (req, res) => {
  try {
    const order = await loadOwnOrder(req);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    if (order.status !== "served") {
      return res.status(400).json({ msg: "You can leave feedback once your order has been served." });
    }
    if (await Feedback.exists({ orderId: order._id })) {
      return res.status(409).json({ msg: "You have already left feedback for this order." });
    }

    const valid = (v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 5;
    const { rating, foodRating, serviceRating, ambienceRating, tags, comment, customerName } = req.body;
    if (!valid(rating)) return res.status(400).json({ msg: "Please choose an overall rating from 1 to 5 stars." });

    const feedback = await Feedback.create({
      shopId: order.shopId,
      orderId: order._id,
      tableNo: order.tableNo,
      customerPhone: order.customerPhone,
      customerName: typeof customerName === "string" ? customerName.trim().slice(0, 60) || undefined : undefined,
      rating: Number(rating),
      foodRating: valid(foodRating) ? Number(foodRating) : undefined,
      serviceRating: valid(serviceRating) ? Number(serviceRating) : undefined,
      ambienceRating: valid(ambienceRating) ? Number(ambienceRating) : undefined,
      tags: Array.isArray(tags) ? tags.filter((t) => FEEDBACK_TAGS.includes(t)) : [],
      comment: typeof comment === "string" ? comment.trim().slice(0, 1000) || undefined : undefined,
    });

    res.status(201).json({ msg: "Thank you for your feedback!", feedbackId: feedback._id });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ msg: "You have already left feedback for this order." });
    }
    console.error("Submit Feedback Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};
