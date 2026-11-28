import Shop from "../models/Shop.js";
import ShopAdmin from "../models/ShopAdmin.js";
import Admin from "../models/Admin.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Table from "../models/Table.js";

/* ================================
   Create Shop + Shop Admin
================================ */
export const createShop = async (req, res) => {
    try {
        const {
            shopName,
            ownerName,
            email,
            phone,
            password,
            address,
        } = req.body;

        // Validate
        if (
            !shopName ||
            !ownerName ||
            !email ||
            !phone ||
            !password
        ) {
            return res.status(400).json({
                msg: "All required fields must be filled",
            });
        }

        const errors = {};
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) errors.email = "Email must look like name@shop.com";
        if (String(password).length < 6) errors.password = "Password must be at least 6 characters";
        if (Object.keys(errors).length) {
            return res.status(400).json({ msg: Object.values(errors)[0], errors });
        }

        // Check if email exists (as an admin login or as another shop's contact)
        const normalizedEmail = String(email).trim().toLowerCase();
        const [adminExists, shopExists] = await Promise.all([
            ShopAdmin.findOne({ email: normalizedEmail }),
            Shop.findOne({ email: normalizedEmail }),
        ]);

        if (adminExists || shopExists) {
            return res
                .status(400)
                .json({ msg: "Email already registered", errors: { email: "This email is already registered" } });
        }

        /* Create Shop */
        const shop = await Shop.create({
            name: String(shopName).trim(),
            ownerName: String(ownerName).trim(),
            phone: String(phone).trim(),
            email: normalizedEmail,
            address,
            createdBy: req.user._id,
        });

        /* Generate QR URL */
        const frontendBase = (process.env.FRONTEND_URL || "").split(",")[0].trim().replace(/\/+$/, "");
        const qrUrl = `${frontendBase}/shop/${shop._id}`;

        shop.qrUrl = qrUrl;
        await shop.save();

        /* Create Shop Admin */
        let shopAdmin;
        try {
            shopAdmin = await ShopAdmin.create({
                name: String(ownerName).trim(),
                email: normalizedEmail,
                phone: String(phone).trim(),
                password, // auto hashed
                shopId: shop._id,
            });
        } catch (err) {
            await shop.deleteOne(); // don't leave a shop nobody can log in to
            throw err;
        }

        res.status(201).json({
            msg: "Shop Created Successfully ✅",

            shop: {
                id: shop._id,
                name: shop.name,
                qrUrl: shop.qrUrl,
                status: shop.status,
            },

            admin: {
                name: shopAdmin.name,
                email: shopAdmin.email,
            },
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ msg: "Email already registered", errors: { email: "This email is already registered" } });
        }
        console.error("Create Shop Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};

/* ================================
   Add Extra Shop Admin
================================ */
export const addShopAdmin = async (req, res) => {
    try {
        const {
            shopId,
            name,
            email,
            phone,
            password,
        } = req.body;

        // Validate
        if (!shopId || !name || !email || !phone || !password) {
            return res.status(400).json({
                msg: "All required fields are mandatory",
            });
        }

        // Check if email exists
        const exists = await ShopAdmin.findOne({ email });

        if (exists) {
            return res.status(400).json({
                msg: "Admin already exists with this email",
            });
        }

        // Create New Shop Admin
        const shopAdmin = await ShopAdmin.create({
            name,
            email,
            phone,
            password, // auto hashed
            shopId,
        });

        res.status(201).json({
            msg: "New Shop Admin Created ✅",
            admin: {
                id: shopAdmin._id,
                name: shopAdmin.name,
                email: shopAdmin.email,
                phone: shopAdmin.phone,
            },
        });

    } catch (error) {
        console.error("Add Shop Admin Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};

/* ================================
   Create New Master Admin
================================ */
export const createMasterAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                msg: "All fields are required",
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({ msg: "Password must be at least 6 characters" });
        }

        // Check if admin already exists
        const exists = await Admin.findOne({ email: String(email).trim().toLowerCase() });

        if (exists) {
            return res.status(400).json({
                msg: "Admin already exists with this email",
            });
        }

        // Create Admin (password auto-hashed)
        const admin = await Admin.create({
            name,
            email,
            password,
        });

        res.status(201).json({
            msg: "New Master Admin Created ✅",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
            },
        });

    } catch (error) {
        console.error("Create Master Admin Error:", error);
        res.status(500).json({
            msg: "Server Error",
        });
    }
};

/* ================================
   Get All Shops
================================ */
export const getAllShops = async (req, res) => {
    try {
        const shops = await Shop.find()
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(shops);
    } catch (error) {
        console.error("Get All Shops Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};

/* ================================
   Get Dashboard Stats
================================ */
export const getDashboardStats = async (req, res) => {
    try {
        const totalShops = await Shop.countDocuments();
        const activeShops = await Shop.countDocuments({ status: 'active' });
        const blockedShops = await Shop.countDocuments({ status: 'blocked' });
        const totalAdmins = await ShopAdmin.countDocuments();
        const totalOrders = await Order.countDocuments();

        res.json({
            totalShops,
            activeShops,
            blockedShops,
            totalAdmins,
            totalOrders,
        });
    } catch (error) {
        console.error("Get Dashboard Stats Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};

/* ================================
   Toggle Shop Status
================================ */
export const toggleShopStatus = async (req, res) => {
    try {
        const { shopId } = req.params;

        const shop = await Shop.findById(shopId);

        if (!shop) {
            return res.status(404).json({ msg: "Shop not found" });
        }

        shop.status = shop.status === 'active' ? 'blocked' : 'active';
        await shop.save();

        res.json({
            msg: `Shop ${shop.status === 'active' ? 'activated' : 'blocked'} successfully`,
            status: shop.status,
        });
    } catch (error) {
        console.error("Toggle Shop Status Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};

/* ================================
   Delete Shop
================================ */
export const deleteShop = async (req, res) => {
    try {
        const { shopId } = req.params;

        const shop = await Shop.findById(shopId);

        if (!shop) {
            return res.status(404).json({ msg: "Shop not found" });
        }

        // Delete associated admins, menu and tables. Orders and feedback are
        // kept so Branch Sales history stays correct ("Deleted shop").
        await Promise.all([
            ShopAdmin.deleteMany({ shopId }),
            Product.deleteMany({ shopId }),
            Table.deleteMany({ shopId }),
        ]);

        // Delete the shop
        await shop.deleteOne();

        res.json({ msg: "Shop deleted successfully" });
    } catch (error) {
        console.error("Delete Shop Error:", error);
        res.status(500).json({ msg: "Server Error" });
    }
};
