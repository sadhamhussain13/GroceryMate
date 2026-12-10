const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    icon: { type: String, default: "🗂️" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null = built-in
    order: { type: Number, default: 1000 }, // built-in ones use 0 to 6, so yours come after
  },
  { timestamps: true }
);

// Names are unique per owner, not globally
categorySchema.index({ owner: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Category", categorySchema);