import mongoose from "mongoose";
import express from "express";
import { 
  createShop, 
  addShopAdmin, 
  createMasterAdmin,
  getAllShops,
  getDashboardStats,
  toggleShopStatus,
  deleteShop,
} from "../controllers/masterController.js";
import { getFeedbackSummary, getBranchFeedback, getSales } from "../controllers/feedbackController.js";
import { protect, isMasterAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Malformed ids → 404 instead of a Mongoose CastError (500) */
const validId = (label) => (req, res, next, value) =>
  mongoose.isValidObjectId(value) ? next() : res.status(404).json({ msg: `${label} not found` });
router.param("shopId", validId("Shop"));


/* Create Shop */
router.post("/create-shop",protect,isMasterAdmin,createShop);

/* Add Extra Shop Admin */
router.post("/add-shop-admin",protect,isMasterAdmin,addShopAdmin);

/* Create New Master Admin */
router.post("/create-admin",protect,isMasterAdmin,createMasterAdmin);

/* Get All Shops */
router.get("/shops", protect, isMasterAdmin, getAllShops);

/* Get Dashboard Stats */
router.get("/dashboard-stats", protect, isMasterAdmin, getDashboardStats);

/* Toggle Shop Status */
router.patch("/shop/:shopId/toggle-status", protect, isMasterAdmin, toggleShopStatus);

/* Delete Shop */
router.delete("/shop/:shopId", protect, isMasterAdmin, deleteShop);

/* Feedback & Ratings */
router.get("/feedback", protect, isMasterAdmin, getFeedbackSummary);
router.get("/feedback/:shopId", protect, isMasterAdmin, getBranchFeedback);

/* Branch Sales */
router.get("/sales", protect, isMasterAdmin, getSales);

export default router;
