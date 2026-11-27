import mongoose from "mongoose";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import Table from "../models/Table.js";

const CATEGORIES = Product.schema.path("category").enumValues;
const PRODUCT_FIELDS = ["name", "price", "category", "description", "image", "isVeg", "allergens", "isAvailable"];

/* Validates the editable product fields (Figma S-04 rules). Returns
   { data } with cleaned values, or { errors: { field: message } }. */
const cleanProduct = (body, { partial = false } = {}) => {
  const data = {};
  const errors = {};
  for (const key of PRODUCT_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key];
  }

  if (!partial || data.name !== undefined) {
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (name.length < 2 || name.length > 40) errors.name = "Enter an item name (2–40 characters).";
    else data.name = name;
  }
  if (!partial || data.price !== undefined) {
    const price = Number(data.price);
    if (!Number.isFinite(price) || price < 50 || price > 50000) errors.price = "Price must be between PKR 50 and PKR 50,000.";
    else data.price = Math.round(price * 100) / 100;
  }
  if (!partial || data.category !== undefined) {
    const category = typeof data.category === "string" ? data.category.trim().toLowerCase() : "";
    if (!CATEGORIES.includes(category)) errors.category = "Choose a category.";
    else data.category = category;
  }
  for (const key of ["description", "image", "allergens"]) {
    if (data[key] !== undefined) data[key] = typeof data[key] === "string" ? data[key].trim() : "";
  }
  if (data.allergens && data.allergens.length > 120) errors.allergens = "Keep allergens under 120 characters.";
  if (data.description && data.description.length > 300) errors.description = "Keep the description under 300 characters.";
  for (const key of ["isVeg", "isAvailable"]) {
    if (data[key] !== undefined) data[key] = Boolean(data[key]);
  }

  return Object.keys(errors).length ? { errors } : { data };
};

const validationFailed = (res, errors) =>
  res.status(400).json({ msg: Object.values(errors)[0], errors });

/* ================================
   Add Product (Shop Admin)
================================ */
export const addProduct = async (req, res) => {
  try {
    const { data, errors } = cleanProduct(req.body || {});
    if (errors) return validationFailed(res, errors);

    const product = await Product.create({
      ...data,
      shopId: req.user.shopId,
      createdBy: req.user._id,
    });

    res.status(201).json({
      msg: "Product Added ✅",
      product,
    });

  } catch (error) {
    console.error("Add Product Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Update Product
================================ */
export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ msg: "Product not found" });
    }
    const product = await Product.findOne({
      _id: req.params.id,
      shopId: req.user.shopId,
    });

    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    // Only whitelisted fields – never shopId/createdBy from the request body
    const { data, errors } = cleanProduct(req.body || {}, { partial: true });
    if (errors) return validationFailed(res, errors);
    Object.assign(product, data);

    await product.save();

    res.json({
      msg: "Product Updated ✅",
      product,
    });

  } catch (error) {
    console.error("Update Product Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Delete Product
================================ */
export const deleteProduct = async (req, res) => {
  try {
    const product = mongoose.isValidObjectId(req.params.id)
      ? await Product.findOne({ _id: req.params.id, shopId: req.user.shopId })
      : null;

    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    await product.deleteOne();

    res.json({ msg: "Product Deleted ✅" });

  } catch (error) {
    console.error("Delete Product Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get Shop Menu (Public)
================================ */
export const getShopMenu = async (req, res) => {
  try {
    const products = await Product.find({
      shopId: req.params.shopId,
      isAvailable: true,
    }).sort({ category: 1, name: 1 });

    res.json(products);

  } catch (error) {
    console.error("Get Menu Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get All Products (Shop Admin)
================================ */
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({
      shopId: req.user.shopId,
    }).sort({ createdAt: -1 });

    res.json(products);

  } catch (error) {
    console.error("Get Products Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Toggle Availability
================================ */
export const toggleAvailability = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      shopId: req.user.shopId,
    });

    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    product.isAvailable = !product.isAvailable;
    await product.save();

    res.json({
      msg: "Availability Updated ✅",
      isAvailable: product.isAvailable,
    });

  } catch (error) {
    console.error("Toggle Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get Shop Profile (Shop Admin)
================================ */
export const getShopProfile = async (req, res) => {
  try {
    const shop = await Shop.findById(req.user.shopId);

    if (!shop) {
      return res.status(404).json({ msg: "Shop not found" });
    }

    res.json(shop);

  } catch (error) {
    console.error("Get Shop Profile Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Update Shop Profile (Shop Admin)
================================ */
export const updateShopProfile = async (req, res) => {
  try {
    const {
      name,
      ownerName,
      phone,
      address,
      description,
      openingTime,
      closingTime,
    } = req.body;

    const shop = await Shop.findById(req.user.shopId);

    if (!shop) {
      return res.status(404).json({ msg: "Shop not found" });
    }

    // Update allowed fields
    if (name) shop.name = name;
    if (ownerName) shop.ownerName = ownerName;
    if (phone) shop.phone = phone;
    if (address !== undefined) shop.address = address;
    if (description !== undefined) shop.description = description;
    if (openingTime !== undefined) shop.openingTime = openingTime;
    if (closingTime !== undefined) shop.closingTime = closingTime;

    await shop.save();

    res.json({
      msg: "Shop Profile Updated ✅",
      shop,
    });

  } catch (error) {
    console.error("Update Shop Profile Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

const validateTableNumbers = ({ tableNumber, capacity }) => {
  if (tableNumber !== undefined && (!Number.isInteger(Number(tableNumber)) || Number(tableNumber) < 1 || Number(tableNumber) > 9999)) {
    return "Table number must be a whole number from 1 to 9999";
  }
  if (capacity !== undefined && (!Number.isInteger(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 50)) {
    return "Capacity must be a whole number from 1 to 50";
  }
  return null;
};

/* ================================
   Create Table
================================ */
export const createTable = async (req, res) => {
  try {
    const { capacity } = req.body;
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const tableNumber = Number(req.body.tableNumber);

    // Validation
    if (!name || !req.body.tableNumber || !capacity) {
      return res.status(400).json({
        msg: "Name, table number, and capacity are required",
      });
    }
    const tableError = validateTableNumbers({ tableNumber, capacity });
    if (tableError) return res.status(400).json({ msg: tableError });

    // Check if table number already exists for this shop
    const existingTable = await Table.findOne({
      shopId: req.user.shopId,
      tableNumber,
    });

    if (existingTable) {
      return res.status(400).json({
        msg: "Table number already exists for this shop",
      });
    }

    const table = await Table.create({
      name,
      tableNumber,
      capacity: Number(capacity),
      shopId: req.user.shopId,
    });

    res.status(201).json({
      msg: "Table Created ✅",
      table,
    });

  } catch (error) {
    console.error("Create Table Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get All Tables (Shop Admin)
================================ */
export const getAllTables = async (req, res) => {
  try {
    const tables = await Table.find({
      shopId: req.user.shopId,
    }).sort({ tableNumber: 1 });

    res.json(tables);

  } catch (error) {
    console.error("Get Tables Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get Table Details
================================ */
export const getTableDetails = async (req, res) => {
  try {
    const table = await Table.findOne({
      _id: req.params.id,
      shopId: req.user.shopId,
    });

    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }

    res.json(table);

  } catch (error) {
    console.error("Get Table Details Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Update Table
================================ */
export const updateTable = async (req, res) => {
  try {
    const table = await Table.findOne({
      _id: req.params.id,
      shopId: req.user.shopId,
    });

    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }

    // Check if table number is being changed and if new number already exists
    if (req.body.tableNumber !== undefined && Number(req.body.tableNumber) !== table.tableNumber) {
      const existingTable = await Table.findOne({
        shopId: req.user.shopId,
        tableNumber: req.body.tableNumber,
      });

      if (existingTable) {
        return res.status(400).json({
          msg: "Table number already exists for this shop",
        });
      }
    }

    const { name, tableNumber, capacity, status } = req.body;
    const tableError = validateTableNumbers({ tableNumber, capacity });
    if (tableError) return res.status(400).json({ msg: tableError });
    if (name !== undefined && !String(name).trim()) return res.status(400).json({ msg: "Table name is required" });
    if (status !== undefined && !["available", "occupied"].includes(status)) {
      return res.status(400).json({ msg: "Invalid table status" });
    }
    if (name !== undefined) table.name = name;
    if (tableNumber !== undefined) table.tableNumber = tableNumber;
    if (capacity !== undefined) table.capacity = capacity;
    if (status !== undefined) table.status = status;
    await table.save();

    res.json({
      msg: "Table Updated ✅",
      table,
    });

  } catch (error) {
    console.error("Update Table Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Delete Table
================================ */
export const deleteTable = async (req, res) => {
  try {
    const table = await Table.findOne({
      _id: req.params.id,
      shopId: req.user.shopId,
    });

    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }

    await table.deleteOne();

    res.json({ msg: "Table Deleted ✅" });

  } catch (error) {
    console.error("Delete Table Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Get Table by QR Code
================================ */
export const getTableByQrCode = async (req, res) => {
  try {
    const table = await Table.findOne({
      qrCode: req.params.qrCode,
    });

    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }

    res.json(table);

  } catch (error) {
    console.error("Get Table by QR Code Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};

/* ================================
   Clear a "Call a Waiter" request (Shop Admin)
================================ */
export const clearWaiterCall = async (req, res) => {
  try {
    const table = await Table.findOneAndUpdate(
      { _id: req.params.id, shopId: req.user.shopId },
      { waiterCalledAt: null },
      { new: true }
    );
    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }
    res.json({ msg: "Waiter request cleared ✅", table });
  } catch (error) {
    console.error("Clear Waiter Call Error:", error);
    res.status(500).json({ msg: "Server Error" });
  }
};
