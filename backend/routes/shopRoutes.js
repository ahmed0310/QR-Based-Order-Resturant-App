import mongoose from "mongoose";
import express from "express";

import {
  addProduct,
  updateProduct,
  deleteProduct,
  getShopMenu,
  getAllProducts,
  toggleAvailability,
  getShopProfile,
  updateShopProfile,
  createTable,
  getAllTables,
  getTableDetails,
  updateTable,
  deleteTable,
  getTableByQrCode,
  clearWaiterCall,
} from "../controllers/shopController.js";

import {
  protect,
  isShopAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

/* Malformed ids → 404 instead of a Mongoose CastError (500) */
const validId = (label) => (req, res, next, value) =>
  mongoose.isValidObjectId(value) ? next() : res.status(404).json({ msg: `${label} not found` });
router.param("id", validId("Item"));
router.param("shopId", validId("Shop"));


/* Shop Profile Routes */
router.get("/profile", protect, isShopAdmin, getShopProfile);
router.put("/profile", protect, isShopAdmin, updateShopProfile);

/* Shop Admin Routes */
router.get("/products", protect, isShopAdmin, getAllProducts);

router.post("/", protect, isShopAdmin, addProduct);

router.put("/:id", protect, isShopAdmin, updateProduct);

router.delete("/:id", protect, isShopAdmin, deleteProduct);

router.patch(
  "/:id/toggle",
  protect,
  isShopAdmin,
  toggleAvailability
);

/* Table Management Routes */
router.post("/tables", protect, isShopAdmin, createTable);
router.get("/tables", protect, isShopAdmin, getAllTables);
router.get("/tables/:id", protect, isShopAdmin, getTableDetails);
router.put("/tables/:id", protect, isShopAdmin, updateTable);
router.delete("/tables/:id", protect, isShopAdmin, deleteTable);
router.patch("/tables/:id/waiter-done", protect, isShopAdmin, clearWaiterCall);

/* Public Table Routes */
router.get("/table/qr/:qrCode", getTableByQrCode);

/* Public Menu */
router.get("/menu/:shopId", getShopMenu);

export default router;
