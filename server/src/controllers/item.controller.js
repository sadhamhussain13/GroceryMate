const mongoose = require("mongoose");
const Item = require("../models/Item");
const Category = require("../models/Category");
const UserItemPrice = require("../models/UserItemPrice");
const applyUserPrices = require("../utils/applyUserPrices");
const escapeRegex = require("../utils/escapeRegex");
const { visibleTo, isOwner } = require("../utils/visibility");

const exactName = (name) => new RegExp(`^${escapeRegex(name)}$`, "i"); // case-insensitive
const dupMessage = "This category already has an item with that name";

const itemNameTaken = (userId, categoryId, name, excludeId) =>
  Item.exists({
    ...visibleTo(userId),
    category: categoryId,
    name: exactName(name),
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });

// GET /api/items/search?q=tom&category=<id>&limit=30
exports.searchItems = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ items: [] });
    if (q.length > 50) {
      return res.status(400).json({ message: "Search text is too long" });
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);

    const filter = {
      isActive: true,
      ...visibleTo(userId),
      name: { $regex: escapeRegex(q), $options: "i" },
    };
    if (req.query.category && mongoose.isValidObjectId(req.query.category)) {
      filter.category = req.query.category;
    }

    const items = await Item.find(filter)
      .populate("category", "name icon")
      .limit(limit)
      .lean();

    // Names that START with the search text come first, then alphabetical
    const ql = q.toLowerCase();
    items.sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(ql)) -
          Number(a.name.toLowerCase().startsWith(ql)) ||
        a.name.localeCompare(b.name)
    );

    res.json({ items: await applyUserPrices(userId, items) });
  } catch (err) {
    next(err);
  }
};

// POST /api/items
// Body: { name, icon?, unit, price, categoryId }  OR  { ..., newCategory: "Bakery" }
exports.createItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { categoryId, newCategory, name, unit, price } = req.body;
    const icon = (req.body.icon || "").trim() || "📦";

    let category;
    if (categoryId) {
      category = await Category.findOne({ _id: categoryId, ...visibleTo(userId) });
      if (!category) return res.status(404).json({ message: "Category not found" });
    } else {
      // Reuse a category with the same name if it exists (built-in or yours), else create it
      const wanted = newCategory.trim();
      category = await Category.findOne({ ...visibleTo(userId), name: exactName(wanted) });
      if (!category) category = await Category.create({ name: wanted, owner: userId });
    }

    if (await itemNameTaken(userId, category._id, name)) {
      return res.status(409).json({ message: dupMessage });
    }

    const item = await Item.create({
      name,
      icon,
      unit,
      category: category._id,
      defaultPrice: Number(price),
      owner: userId,
    });

    const [out] = await applyUserPrices(userId, [item.toObject()]);
    res.status(201).json({
      item: out,
      category: { _id: category._id, name: category.name, icon: category.icon },
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: dupMessage });
    next(err);
  }
};

// PATCH /api/items/:id   (your own items only)
exports.updateItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const item = await Item.findOne({ _id: req.params.id, ...visibleTo(userId) });
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (!isOwner(item, userId)) {
      return res.status(403).json({ message: "Built-in items can't be changed" });
    }

    if (req.body.name !== undefined && req.body.name !== item.name) {
      if (await itemNameTaken(userId, item.category, req.body.name, item._id)) {
        return res.status(409).json({ message: dupMessage });
      }
      item.name = req.body.name;
    }
    if (req.body.icon !== undefined && req.body.icon.trim()) item.icon = req.body.icon.trim();
    if (req.body.unit !== undefined) item.unit = req.body.unit;
    if (req.body.price !== undefined) {
      item.defaultPrice = Number(req.body.price);
      // The price was set here on purpose, so drop any older per-list override
      await UserItemPrice.deleteOne({ user: userId, item: item._id });
    }

    await item.save();

    const [out] = await applyUserPrices(userId, [item.toObject()]);
    res.json({ item: out });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: dupMessage });
    next(err);
  }
};

// DELETE /api/items/:id   (your own items only)
exports.deleteItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const item = await Item.findOne({ _id: req.params.id, ...visibleTo(userId) });
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (!isOwner(item, userId)) {
      return res.status(403).json({ message: "Built-in items can't be deleted" });
    }

    await UserItemPrice.deleteMany({ item: item._id });
    await item.deleteOne();

    res.json({ message: "Item deleted" });
  } catch (err) {
    next(err);
  }
};