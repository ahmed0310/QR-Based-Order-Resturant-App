import express from "express";
import { getShopFeedback } from "../controllers/feedbackController.js";
import { protect, isShopAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Shop Admin - own feedback */
router.get("/shop", protect, isShopAdmin, getShopFeedback);

export default router;
