const UserItemPrice = require("../models/UserItemPrice");

// Adds `price` (the user's price if set, otherwise the default) and `isMine`
module.exports = async (userId, items) => {
  if (items.length === 0) return items;

  const custom = await UserItemPrice.find({
    user: userId,
    item: { $in: items.map((i) => i._id) },
  }).lean();

  const map = new Map(custom.map((c) => [String(c.item), c.price]));

  return items.map((i) => ({
    ...i,
    price: map.has(String(i._id)) ? map.get(String(i._id)) : i.defaultPrice,
    hasCustomPrice: map.has(String(i._id)),
    isMine: Boolean(i.owner) && String(i.owner) === String(userId),
  }));
};