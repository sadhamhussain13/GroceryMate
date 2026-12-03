const mongoose = require("mongoose");
const Item = require("../models/Item");
const applyUserPrices = require("../utils/applyUserPrices"); // add at the top

// Escape special characters so user input can't break (or abuse) the regex
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/items/search?q=tom&category=<id>&limit=30
exports.searchItems = async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ items: [] });
    if (q.length > 50) {
      return res.status(400).json({ message: "Search text is too long" });
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);

    const filter = {
      isActive: true,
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

    const itemsWithPrices = await applyUserPrices(req.user._id, items);

    res.json({ items: itemsWithPrices });
  } catch (err) {
    next(err);
  }
};