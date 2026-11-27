import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

    tableNo: {
      type: String,
    },

    customerName: {
      type: String,
      trim: true,
    },

    customerPhone: {
      type: String,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    foodRating: { type: Number, min: 1, max: 5 },
    serviceRating: { type: Number, min: 1, max: 5 },
    ambienceRating: { type: Number, min: 1, max: 5 },

    tags: {
      type: [String],
      default: [],
    },

    comment: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ shopId: 1, createdAt: -1 });
/* One review per order */
feedbackSchema.index({ orderId: 1 }, { unique: true, sparse: true });

export default mongoose.model("Feedback", feedbackSchema);
