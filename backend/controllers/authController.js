import Admin from "../models/Admin.js";
import ShopAdmin from "../models/ShopAdmin.js";
import Shop from "../models/Shop.js";
import generateToken from "../utils/genToken.js";

/* Brute-force protection (Figma M-01): 5 wrong passwords in a row lock the
   account for 15 minutes; the error tells the user how many tries are left. */
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");

const lockedResponse = (res, account) => {
  const minutes = Math.max(1, Math.ceil((account.lockUntil.getTime() - Date.now()) / 60000));
  return res.status(423).json({
    code: "ACCOUNT_LOCKED",
    msg: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    retryInMinutes: minutes,
  });
};

/**
 * Shared credential check. Returns the account on success, or sends the
 * error response itself and returns null.
 */
const verifyCredentials = async (Model, req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    res.status(400).json({ msg: "Email and password are required" });
    return null;
  }

  const account = await Model.findOne({ email });
  if (!account) {
    res.status(401).json({ code: "INVALID_CREDENTIALS", field: "email", msg: "Email or password is incorrect." });
    return null;
  }

  if (account.lockUntil && account.lockUntil.getTime() > Date.now()) {
    lockedResponse(res, account);
    return null;
  }

  const isMatch = await account.matchPassword(password);
  if (!isMatch) {
    // An expired lock starts a fresh count
    const previous = account.lockUntil ? 0 : account.failedLogins || 0;
    account.failedLogins = previous + 1;
    account.lockUntil = null;
    if (account.failedLogins >= MAX_ATTEMPTS) {
      account.failedLogins = 0;
      account.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60000);
      await account.save();
      lockedResponse(res, account);
      return null;
    }
    await account.save();
    res.status(401).json({
      code: "INVALID_CREDENTIALS",
      field: "password",
      msg: "Email or password is incorrect.",
      attemptsLeft: MAX_ATTEMPTS - account.failedLogins,
      lockMinutes: LOCK_MINUTES,
    });
    return null;
  }

  if (account.failedLogins || account.lockUntil) {
    account.failedLogins = 0;
    account.lockUntil = null;
    await account.save();
  }
  return account;
};

/* ================================
   Master Admin Login
================================ */
export const adminLogin = async (req, res) => {
  try {
    const admin = await verifyCredentials(Admin, req, res);
    if (!admin) return;

    const token = generateToken(admin._id, "master");
    res.json({ token, role: "master", name: admin.name });
  } catch (error) {
    console.error("Admin Login Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Shop Admin Login
================================ */
export const shopLogin = async (req, res) => {
  try {
    const shopAdmin = await verifyCredentials(ShopAdmin, req, res);
    if (!shopAdmin) return;

    if (!shopAdmin.isActive) {
      return res.status(403).json({ code: "ACCOUNT_DISABLED", msg: "This account has been disabled. Contact your Master Admin." });
    }

    // Figma S-01: a blocked shop's admin can't log in
    const shop = await Shop.findById(shopAdmin.shopId).populate("createdBy", "email");
    if (!shop) {
      return res.status(403).json({ code: "SHOP_MISSING", msg: "This shop no longer exists. Contact your Master Admin." });
    }
    if (shop.status === "blocked") {
      const contact = shop.createdBy?.email;
      return res.status(403).json({
        code: "SHOP_BLOCKED",
        msg: `The Master Admin has blocked ${shop.name}. ${contact ? `Contact them at ${contact}` : "Contact your Master Admin"} to restore access.`,
        shopName: shop.name,
        contactEmail: contact || null,
      });
    }

    const token = generateToken(shopAdmin._id, "shop", shopAdmin.shopId);
    res.json({ token, role: "shop", name: shopAdmin.name, shopId: shopAdmin.shopId });
  } catch (error) {
    console.error("Shop Login Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};
