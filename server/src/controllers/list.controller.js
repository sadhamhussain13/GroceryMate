const List = require("../models/MonthlyList");
const Item = require("../models/Item");
const UserItemPrice = require("../models/UserItemPrice");
const { currentMonthKey } = require("../utils/month");
const { getOrCreateList, serializeList } = require("../utils/listHelpers");
const { MAX_LIST_ITEMS } = require("../constants");

// GET /api/lists/current
exports.getCurrentList = async (req, res, next) => {
  try {
    const list = await getOrCreateList(req.user._id, currentMonthKey());
    res.json({ list: serializeList(list) });
  } catch (err) {
    next(err);
  }
};

// POST /api/lists/current/items
// Body: { itemId, quantity? }  OR  { name, unit, price, quantity? } for a custom item
exports.addItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const month = currentMonthKey();
    const quantity = req.body.quantity !== undefined ? Number(req.body.quantity) : 1;

    let entry;
    if (req.body.itemId) {
      const item = await Item.findOne({ _id: req.body.itemId, isActive: true }).lean();
      if (!item) return res.status(404).json({ message: "Item not found" });

      const custom = await UserItemPrice.findOne({ user: userId, item: item._id }).lean();
      entry = {
        item: item._id,
        name: item.name,
        icon: item.icon,
        unit: item.unit,
        price: custom ? custom.price : item.defaultPrice,
        quantity,
        isCustom: false,
      };
    } else {
      entry = {
        item: null,
        name: req.body.name,
        icon: "🛒",
        unit: req.body.unit,
        price: Number(req.body.price),
        quantity,
        isCustom: true,
      };
    }

    await getOrCreateList(userId, month);

    // Only push if: the item isn't already in the list, and the list isn't full
    const filter = { user: userId, month, [`items.${MAX_LIST_ITEMS - 1}`]: { $exists: false } };
    if (entry.item) filter["items.item"] = { $ne: entry.item };

    let list = await List.findOneAndUpdate(
      filter,
      { $push: { items: entry } },
      { new: true }
    ).lean();

    if (!list) {
      list = await List.findOne({ user: userId, month }).lean();
      if (list.items.length >= MAX_LIST_ITEMS) {
        return res
          .status(400)
          .json({ message: `Your list can hold up to ${MAX_LIST_ITEMS} items` });
      }
      // Otherwise the item was already selected: treat as success (double tap safe)
    }

    res.status(201).json({ list: serializeList(list) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/lists/current/items/:entryId   Body: { quantity?, price? }
exports.updateItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { entryId } = req.params;
    const { quantity, price } = req.body;

    const set = {};
    if (quantity !== undefined) set["items.$.quantity"] = Number(quantity);
    if (price !== undefined) set["items.$.price"] = Number(price);

    const list = await List.findOneAndUpdate(
      { user: userId, month: currentMonthKey(), "items._id": entryId },
      { $set: set },
      { new: true }
    ).lean();

    if (!list) return res.status(404).json({ message: "Item not found in your list" });

    // Remember the user's price for catalog items, so next time it is pre-filled
    if (price !== undefined) {
      const entry = list.items.find((e) => String(e._id) === entryId);
      if (entry && entry.item) {
        await UserItemPrice.findOneAndUpdate(
          { user: userId, item: entry.item },
          { price: Number(price) },
          { upsert: true }
        );
      }
    }

    res.json({ list: serializeList(list) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/lists/current/items/:entryId
exports.removeItem = async (req, res, next) => {
  try {
    const list = await List.findOneAndUpdate(
      { user: req.user._id, month: currentMonthKey() },
      { $pull: { items: { _id: req.params.entryId } } },
      { new: true }
    ).lean();

    if (!list) return res.status(404).json({ message: "List not found" });
    res.json({ list: serializeList(list) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/lists/current/items   (clear everything)
exports.clearList = async (req, res, next) => {
  try {
    const list = await List.findOneAndUpdate(
      { user: req.user._id, month: currentMonthKey() },
      { $set: { items: [] } },
      { new: true }
    ).lean();

    if (!list) return res.status(404).json({ message: "List not found" });
    res.json({ list: serializeList(list) });
  } catch (err) {
    next(err);
  }
};