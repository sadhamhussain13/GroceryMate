const List = require("../models/MonthlyList");

const round2 = (n) => Math.round(n * 100) / 100;

// Find this month's list, or create an empty one
exports.getOrCreateList = async (userId, month) => {
  try {
    return await List.findOneAndUpdate(
      { user: userId, month },
      { $setOnInsert: { items: [] } },
      { upsert: true, new: true }
    ).lean();
  } catch (err) {
    // Two requests created it at the same moment: the other one won, so just read it
    if (err.code === 11000) return List.findOne({ user: userId, month }).lean();
    throw err;
  }
};

// Shape sent to the frontend: adds line totals and the estimated total
exports.serializeList = (list) => {
  const items = list.items.map((e) => ({
    ...e,
    lineTotal: round2(e.price * e.quantity),
  }));
  return {
    _id: list._id,
    month: list.month,
    items,
    itemCount: items.length,
    estimatedTotal: round2(items.reduce((sum, e) => sum + e.lineTotal, 0)),
  };
};