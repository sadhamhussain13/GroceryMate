require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Category = require("../models/Category");
const Item = require("../models/Item");
const data = require("./data");

(async () => {
  try {
    await connectDB();

    // Drops the old indexes and builds the new per-owner ones
    await Category.syncIndexes();
    await Item.syncIndexes();

    let itemCount = 0;

    for (const [index, cat] of data.entries()) {
      const category = await Category.findOneAndUpdate(
        { name: cat.name, owner: null },
        { name: cat.name, icon: cat.icon, order: index, owner: null },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const ops = cat.items.map(([name, icon, defaultPrice, unit]) => ({
        updateOne: {
          filter: { category: category._id, name, owner: null },
          update: {
            $set: { name, icon, defaultPrice, unit, category: category._id, owner: null, isActive: true },
          },
          upsert: true,
        },
      }));

      await Item.bulkWrite(ops);
      itemCount += ops.length;
    }

    console.log(`Seeded ${data.length} categories and ${itemCount} items`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
})();