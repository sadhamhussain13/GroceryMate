const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, required: true }, // emoji
    order: { type: Number, default: 0 },    // display order
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);