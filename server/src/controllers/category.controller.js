const mongoose = require("mongoose");
const Category = require("../models/Category");
const Item = require("../models/Item");
const UserItemPrice = require("../models/UserItemPrice");
const applyUserPrices = require("../utils/applyUserPrices");
const { visibleTo, isOwner } = require("../utils/visibility");

// GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [categories, counts] = await Promise.all([
      Category.find(visibleTo(userId)).sort({ order: 1, createdAt: 1 }).lean(),
      Item.aggregate([
        { $match: { isActive: true, ...visibleTo(userId) } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      categories: categories.map((c) => ({
        ...c,
        isMine: isOwner(c, userId),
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
    const userId = req.user._id;
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid category id" });
    }

    const category = await Category.findOne({ _id: id, ...visibleTo(userId) }).lean();
    if (!category) return res.status(404).json({ message: "Category not found" });

    const items = await Item.find({ category: id, isActive: true, ...visibleTo(userId) })
      .sort({ name: 1 })
      .lean();

    res.json({
      category: { ...category, isMine: isOwner(category, userId) },
      items: await applyUserPrices(userId, items),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/categories/:id  (your own categories only; deletes the items inside too)
exports.deleteCategory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const category = await Category.findOne({ _id: req.params.id, ...visibleTo(userId) });
    if (!category) return res.status(404).json({ message: "Category not found" });
    if (!isOwner(category, userId)) {
      return res.status(403).json({ message: "Built-in categories can't be deleted" });
    }

    // Everything inside your own category belongs to you
    const items = await Item.find({ category: category._id }, "_id").lean();
    await UserItemPrice.deleteMany({ item: { $in: items.map((i) => i._id) } });
    await Item.deleteMany({ category: category._id });
    await category.deleteOne();

    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};