import mongoose from "mongoose";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";

/* 6-character code printed under each QR code so customers can type it in
   when they can't scan (no ambiguous characters like 0/O or 1/I). */
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const generateShortCode = () =>
    Array.from(crypto.randomBytes(6), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");

const tableSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        tableNumber: {
            type: Number,
            required: true,
        },

        shopId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true,
        },

        capacity: {
            type: Number,
            required: true,
            min: 1,
        },

        status: {
            type: String,
            enum: ["available", "occupied"],
            default: "available",
        },

        /* Set when a customer taps "Call a Waiter"; cleared by staff */
        waiterCalledAt: {
            type: Date,
            default: null,
        },

        qrCode: {
            type: String,
            unique: true,
            default: () => uuidv4(),
        },

        shortCode: {
            type: String,
            unique: true,
            sparse: true,
            uppercase: true,
            default: generateShortCode,
        },
    },
    {
        timestamps: true,
    }
);

/* ================================
   Indexes
================================ */
tableSchema.index({ shopId: 1 });
tableSchema.index({ shopId: 1, tableNumber: 1 }, { unique: true });

export default mongoose.model("Table", tableSchema);
