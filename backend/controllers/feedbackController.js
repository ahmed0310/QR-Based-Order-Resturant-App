import mongoose from "mongoose";
import Feedback from "../models/Feedback.js";
import Shop from "../models/Shop.js";
import Order from "../models/Order.js";

const buildDistribution = (reviews) => {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((r) => {
    distribution[r.rating] = (distribution[r.rating] || 0) + 1;
  });
  return distribution;
};

const average = (reviews) =>
  reviews.length
    ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
    : 0;

/* ================================
   Master - Feedback summary per branch
================================ */
export const getFeedbackSummary = async (req, res) => {
  try {
    const shops = await Shop.find().sort({ createdAt: -1 });
    const stats = await Feedback.aggregate([
      { $group: { _id: "$shopId", count: { $sum: 1 }, avg: { $avg: "$rating" } } },
    ]);
    const byShop = new Map(stats.map((s) => [String(s._id), s]));

    const branches = shops.map((shop) => {
      const s = byShop.get(String(shop._id));
      return {
        _id: shop._id,
        name: shop.name,
        address: shop.address,
        status: shop.status,
        reviewCount: s ? s.count : 0,
        avgRating: s ? Number(s.avg.toFixed(1)) : 0,
      };
    });

    const totalReviews = stats.reduce((sum, s) => sum + s.count, 0);
    const overallAvg = totalReviews
      ? Number((stats.reduce((sum, s) => sum + s.avg * s.count, 0) / totalReviews).toFixed(1))
      : 0;

    res.json({ totalBranches: shops.length, totalReviews, overallAvg, branches });
  } catch (error) {
    console.error("Feedback Summary Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Master - Feedback for one branch
================================ */
export const getBranchFeedback = async (req, res) => {
  try {
    const { shopId } = req.params;
    if (!mongoose.isValidObjectId(shopId)) {
      return res.status(400).json({ msg: "Invalid shop id" });
    }

    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ msg: "Shop not found" });
    }

    const reviews = await Feedback.find({ shopId }).sort({ createdAt: -1 });

    res.json({
      shop: { _id: shop._id, name: shop.name, address: shop.address },
      avgRating: average(reviews),
      totalReviews: reviews.length,
      distribution: buildDistribution(reviews),
      reviews,
    });
  } catch (error) {
    console.error("Branch Feedback Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Shop Admin - Own feedback
================================ */
export const getShopFeedback = async (req, res) => {
  try {
    const reviews = await Feedback.find({ shopId: req.user.shopId }).sort({ createdAt: -1 });
    res.json({
      avgRating: average(reviews),
      totalReviews: reviews.length,
      distribution: buildDistribution(reviews),
      reviews,
    });
  } catch (error) {
    console.error("Shop Feedback Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Master - Sales records across branches
================================ */
export const getSales = async (req, res) => {
  try {
    const { shopId, from, to } = req.query;
    const filter = { status: { $ne: "cancelled" } };

    if (shopId && mongoose.isValidObjectId(shopId)) filter.shopId = shopId;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const orders = await Order.find(filter)
      .populate("shopId", "name")
      .sort({ createdAt: -1 })
      .limit(500);

    res.json(
      orders.map((o) => ({
        _id: o._id,
        orderNumber: o.orderNumber,
        shopId: o.shopId?._id,
        shopName: o.shopId?.name || "Deleted shop",
        createdAt: o.createdAt,
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        totalAmount: o.totalAmount,
      }))
    );
  } catch (error) {
    console.error("Get Sales Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};
