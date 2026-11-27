import express from "express";
import {
  getTableSession,
  callWaiter,
  placeOrder,
  trackOrder,
  submitOrderFeedback,
} from "../controllers/customerController.js";

const router = express.Router();

/* Public customer (QR table) routes */
router.get("/table/:qrCode", getTableSession);
router.post("/table/:qrCode/call-waiter", callWaiter);
router.post("/table/:qrCode/orders", placeOrder);
router.get("/orders/:orderId", trackOrder);
router.post("/orders/:orderId/feedback", submitOrderFeedback);

export default router;
