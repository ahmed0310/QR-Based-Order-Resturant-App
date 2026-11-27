import mongoose from "mongoose";
import express from "express";
import { 
  createQrOrder, 
  getShopOrders, 
  updateOrderStatus,
  getDashboardStats,
  getOrderStatus
} from "../controllers/orderController.js";
import { protect, isShopAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Malformed ids → 404 instead of a Mongoose CastError (500) */
const validId = (label) => (req, res, next, value) =>
  mongoose.isValidObjectId(value) ? next() : res.status(404).json({ msg: `${label} not found` });
router.param("orderId", validId("Order"));


/* Public QR Order */
router.post("/qr", createQrOrder);

/* Public - Customer Order Status Tracking */
router.get("/:orderId/status", getOrderStatus);

/* Shop Admin - Get Orders */
router.get("/shop-orders", protect, isShopAdmin, getShopOrders);

/* Shop Admin - Update Order Status */
router.patch("/:orderId/status", protect, isShopAdmin, updateOrderStatus);

/* Shop Admin - Dashboard Stats */
router.get("/dashboard-stats", protect, isShopAdmin, getDashboardStats);

export default router;
