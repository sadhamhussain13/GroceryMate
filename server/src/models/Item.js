const mongoose = require("mongoose");
const { UNITS } = require("../constants");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    icon: { type: String, default: "📦" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null = built-in
    defaultPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: UNITS, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

itemSchema.index({ owner: 1, category: 1, name: 1 }, { unique: true });
itemSchema.index({ category: 1 });
itemSchema.index({ name: 1 });

module.exports = mongoose.model("Item", itemSchema);