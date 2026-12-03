const mongoose = require("mongoose");
const { UNITS } = require("../constants");

// One selected item inside a list. Values are copied from the catalog
// so past months never change when catalog prices change.
const entrySchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", default: null }, // null = custom item
  name: { type: String, required: true, trim: true, maxlength: 60 },
  icon: { type: String, default: "🛒" },
  unit: { type: String, enum: UNITS, required: true },
  price: { type: Number, required: true, min: 0 }, // estimated price per unit
  quantity: { type: Number, required: true, min: 0.5, max: 100 },
  isCustom: { type: Boolean, default: false },
});

const listSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ }, // "2026-12"
    items: [entrySchema],
  },
  { timestamps: true }
);

// One list per user per month
listSchema.index({ user: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("MonthlyList", listSchema);