const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    icon: { type: String, required: true }, // emoji
    defaultPrice: { type: Number, required: true, min: 0 },
    unit: {
      type: String,
      enum: ["kg", "litre", "piece", "dozen", "pack", "bunch"],
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// No duplicate item names inside one category, and fast lookups by category
itemSchema.index({ category: 1, name: 1 }, { unique: true });
itemSchema.index({ name: 1 });

module.exports = mongoose.model("Item", itemSchema);