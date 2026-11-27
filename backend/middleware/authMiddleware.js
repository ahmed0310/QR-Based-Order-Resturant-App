import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import ShopAdmin from "../models/ShopAdmin.js";
import Shop from "../models/Shop.js";

/* =========================
   Verify JWT (Common)
========================= */
export const protect = async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ code: "NO_TOKEN", msg: "No token, access denied" });
  }

  let user;
  let role;
  try {
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);

    // Try Admin, then ShopAdmin
    user = await Admin.findById(decoded.id).select("-password");
    role = "master";
    if (!user) {
      user = await ShopAdmin.findById(decoded.id).select("-password");
      role = "shop";
    }
  } catch {
    return res.status(401).json({ code: "SESSION_EXPIRED", msg: "Your session has expired. Please log in again." });
  }

  if (!user) {
    return res.status(401).json({ code: "SESSION_EXPIRED", msg: "Your session has expired. Please log in again." });
  }

  // A blocked shop (or disabled admin) loses access immediately, not just at next login
  if (role === "shop") {
    if (!user.isActive) {
      return res.status(403).json({ code: "ACCOUNT_DISABLED", msg: "This account has been disabled." });
    }
    const shop = await Shop.findById(user.shopId).select("status name");
    if (!shop || shop.status !== "active") {
      return res.status(403).json({
        code: "SHOP_BLOCKED",
        msg: shop ? `${shop.name} has been blocked by the Master Admin.` : "This shop no longer exists.",
      });
    }
  }

  req.user = user;
  req.user.role = role;
  next();
};

/* =========================
   Master Admin Only
========================= */
export const isMasterAdmin = (req, res, next) => {
  if (req.user && req.user.role === "master") {
    next();
  } else {
    return res.status(403).json({
      msg: "Only Master Admin can access this route",
    });
  }
};

/* =========================
   Shop Admin Only
========================= */
export const isShopAdmin = (req, res, next) => {
  if (req.user && req.user.role === "shop") {
    next();
  } else {
    return res.status(403).json({
      msg: "Only Shop Admin can access this route",
    });
  }
};
