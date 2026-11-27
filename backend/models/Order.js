import mongoose from "mongoose";

/* ================================
   Order Item Subdocument
================================ */
const orderItemSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },

        name: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        isVeg: {
            type: Boolean,
            default: true,
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 200,
        },
    },
    { _id: false }
);

/* ================================
   Main Order Schema
================================ */
const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            unique: true,
        },

        shopId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true,
        },

        items: {
            type: [orderItemSchema],
            required: true,
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        tableNo: {
            type: String,
        },

        tableId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Table",
        },

        customerPhone: {
            type: String,
        },

        /* Kitchen instructions for the whole order */
        notes: {
            type: String,
            trim: true,
            maxlength: 500,
        },

        subtotal: {
            type: Number,
            min: 0,
        },

        tax: {
            type: Number,
            min: 0,
            default: 0,
        },

        /* Secret handed to the customer's device so it can track the order */
        accessToken: {
            type: String,
            select: false,
        },

        status: {
            type: String,
            enum: [
                "pending",
                "preparing",
                "ready",
                "served",
                "cancelled",
            ],
            default: "pending",
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending",
        },

        paymentMethod: {
            type: String,
            enum: ["cash", "card"],
            default: "cash",
        },

        paymentId: {
            type: String,
        },

        orderSource: {
            type: String,
            enum: ["qr", "manual"],
            default: "qr",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ShopAdmin",
        },
    },
    {
        timestamps: true,
    }
);

/* ================================
   Generate Order Number
================================ */
// Mongoose 9 pre-hooks no longer receive `next` – just return.
orderSchema.pre("save", function () {
    if (this.orderNumber) return;

    const random = Math.floor(1000 + Math.random() * 9000);
    this.orderNumber = `QD-${Date.now()}-${random}`;
});


/* ================================
   Indexes
================================ */
orderSchema.index({ shopId: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ status: 1 });

export default mongoose.model("Order", orderSchema);
