import Admin from "./models/Admin.js";
import Shop from "./models/Shop.js";
import ShopAdmin from "./models/ShopAdmin.js";
import Product from "./models/Product.js";
import Table from "./models/Table.js";

/* Demo logins. Shown in README.md; change them on any real deployment. */
export const DEMO_MASTER = { email: "admin@qrmenu.com", password: "admin123" };
export const DEMO_SHOP_PASSWORD = "shop123";

const SHOPS = [
  {
    shop: { name: "Pizza Paradise", ownerName: "John Doe", phone: "555-0100", email: "contact@pizzaparadise.com", address: "123 Main Street, Downtown", openingTime: "11:00", closingTime: "23:00" },
    admin: { name: "Pizza Admin", email: "admin@pizzaparadise.com", phone: "555-0101" },
    products: [
      ["Margherita Pizza", 1299, "main", "Classic tomato, mozzarella, and basil", true],
      ["Pepperoni Pizza", 1499, "main", "Pepperoni, cheese, and tomato sauce", false],
      ["Vegetarian Supreme", 1399, "main", "Bell peppers, mushrooms, olives, onions", true],
      ["Garlic Bread", 499, "starter", "Toasted bread with garlic butter", true],
      ["Caesar Salad", 799, "starter", "Fresh romaine, parmesan, croutons", true],
      ["Tiramisu", 699, "dessert", "Classic Italian dessert", true],
      ["Coca Cola", 199, "drink", "Chilled soft drink", true],
    ],
  },
  {
    shop: { name: "Burger Heaven", ownerName: "Jane Smith", phone: "555-0200", email: "info@burgerheaven.com", address: "456 Oak Avenue, Uptown", openingTime: "12:00", closingTime: "00:00" },
    admin: { name: "Burger Admin", email: "admin@burgerheaven.com", phone: "555-0201" },
    products: [
      ["Classic Burger", 899, "main", "Beef patty, lettuce, tomato, cheese", false],
      ["Veggie Burger", 799, "main", "Plant-based patty with fresh veggies", true],
      ["Chicken Burger", 949, "main", "Grilled chicken with special sauce", false],
      ["French Fries", 349, "snack", "Crispy golden fries", true],
      ["Onion Rings", 399, "snack", "Crispy battered onion rings", true],
      ["Milkshake", 549, "drink", "Chocolate, vanilla, or strawberry", true],
      ["Ice Cream Sundae", 499, "dessert", "Vanilla ice cream with toppings", true],
    ],
  },
  {
    shop: { name: "Sushi Delight", ownerName: "Mike Johnson", phone: "555-0300", email: "hello@sushidelight.com", address: "789 Pine Road, Midtown", openingTime: "12:00", closingTime: "22:30" },
    admin: { name: "Sushi Admin", email: "admin@sushidelight.com", phone: "555-0301" },
    products: [
      ["California Roll", 1199, "main", "Crab, avocado, cucumber", false],
      ["Vegetable Sushi", 999, "main", "Assorted fresh vegetables", true],
      ["Salmon Sashimi", 1899, "main", "Fresh salmon slices", false],
      ["Miso Soup", 399, "starter", "Traditional Japanese soup", true],
      ["Edamame", 449, "starter", "Steamed soybeans with salt", true],
      ["Green Tea", 249, "drink", "Hot or iced green tea", true],
      ["Mochi Ice Cream", 649, "dessert", "Rice cake with ice cream filling", true],
    ],
  },
];

const TABLES_PER_SHOP = 4;

/* Inserts the demo master admin, 3 shops with admins, menus and tables.
   Expects an open Mongoose connection; does not delete anything. */
export const seedDemoData = async () => {
  const master = await Admin.create({ name: "Master Admin", ...DEMO_MASTER });

  const created = [];
  for (const { shop, admin, products } of SHOPS) {
    const s = await Shop.create({
      ...shop,
      status: "active",
      qrUrl: `${shop.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      createdBy: master._id,
    });
    const a = await ShopAdmin.create({ ...admin, password: DEMO_SHOP_PASSWORD, shopId: s._id, isActive: true });

    await Product.insertMany(
      products.map(([name, price, category, description, isVeg]) => ({
        name, price, category, description, isVeg, isAvailable: true, shopId: s._id, createdBy: a._id,
      }))
    );

    // Table.create (not insertMany) so each table gets its own QR and short code
    const tables = [];
    for (let n = 1; n <= TABLES_PER_SHOP; n++) {
      tables.push(await Table.create({ name: `Table ${n}`, tableNumber: n, capacity: n % 2 ? 4 : 2, shopId: s._id }));
    }

    created.push({ shop: s, admin: a, tables });
  }

  return { master, shops: created };
};

/* Seeds only when the database has no admins yet (first boot of a demo). */
export const seedIfEmpty = async () => {
  if (process.env.SEED_DEMO === "false") return false;
  if (await Admin.estimatedDocumentCount()) return false;
  await seedDemoData();
  console.log(`Empty database: loaded demo data (master login ${DEMO_MASTER.email}) 🌱`);
  return true;
};
