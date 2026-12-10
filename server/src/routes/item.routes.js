const express = require("express");
const { body, param } = require("express-validator");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const { UNITS } = require("../constants");
const c = require("../controllers/item.controller");

const router = express.Router();
router.use(auth);

const idRule = param("id").isMongoId().withMessage("Invalid item id");

const field = (name, optional) => (optional ? body(name).optional() : body(name));

const nameRule = (optional) =>
  field("name", optional).trim().isLength({ min: 1, max: 60 }).withMessage("Item name is required (max 60 characters)");
const unitRule = (optional) => field("unit", optional).isIn(UNITS).withMessage("Choose a valid unit");
const priceRule = (optional) =>
  field("price", optional).isFloat({ min: 0, max: 100000 }).withMessage("Enter a valid price");
const iconRule = body("icon").optional().isLength({ max: 16 }).withMessage("Invalid icon");

router.get("/search", c.searchItems);

router.post(
  "/",
  [
    body("categoryId").optional().isMongoId().withMessage("Invalid category"),
    body("newCategory").optional().trim().isLength({ min: 1, max: 40 }).withMessage("Category name is required (max 40 characters)"),
    body()
      .custom((_, { req }) => req.body.categoryId || req.body.newCategory !== undefined)
      .withMessage("Choose a category or create a new one"),
    nameRule(false),
    unitRule(false),
    priceRule(false),
    iconRule,
  ],
  validate,
  c.createItem
);

router.patch("/:id", [idRule, nameRule(true), unitRule(true), priceRule(true), iconRule], validate, c.updateItem);
router.delete("/:id", [idRule], validate, c.deleteItem);

module.exports = router;