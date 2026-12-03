const mongoose = require("mongoose");

const userItemPriceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

userItemPriceSchema.index({ user: 1, item: 1 }, { unique: true });

module.exports = mongoose.model("UserItemPrice", userItemPriceSchema);