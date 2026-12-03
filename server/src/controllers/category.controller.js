const mongoose = require("mongoose");
const Category = require("../models/Category");
const Item = require("../models/Item");
const applyUserPrices = require("../utils/applyUserPrices"); // add at the top

// GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ order: 1 }).lean(),
      Item.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      categories: categories.map((c) => ({
        ...c,
        itemCount: countMap.get(String(c._id)) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/categories/:id/items
exports.getCategoryItems = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid category id" });
    }

    const category = await Category.findById(id).lean();
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const items = await Item.find({ category: id, isActive: true })
      .sort({ name: 1 })
      .lean();

    const itemsWithPrices = await applyUserPrices(req.user._id, items);

    res.json({ category, items: itemsWithPrices });
  } catch (err) {
    next(err);
  }
};