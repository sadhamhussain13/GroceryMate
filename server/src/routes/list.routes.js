const express = require("express");
const { body, param } = require("express-validator");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const { UNITS } = require("../constants");
const c = require("../controllers/list.controller");

const router = express.Router();
router.use(auth);

// Custom item = no itemId was sent
const isCustom = (value, { req }) => !req.body.itemId;

const quantityRule = body("quantity")
  .optional()
  .isFloat({ min: 0.5, max: 100 })
  .withMessage("Quantity must be between 0.5 and 100");

const addRules = [
  body("itemId").optional().isMongoId().withMessage("Invalid item"),
  quantityRule,
  body("name").if(isCustom).trim().isLength({ min: 1, max: 60 }).withMessage("Item name is required (max 60 characters)"),
  body("unit").if(isCustom).isIn(UNITS).withMessage("Choose a valid unit"),
  body("price").if(isCustom).isFloat({ min: 0, max: 100000 }).withMessage("Enter a valid price"),
];

const updateRules = [
  param("entryId").isMongoId().withMessage("Invalid list entry"),
  quantityRule,
  body("price").optional().isFloat({ min: 0, max: 100000 }).withMessage("Enter a valid price"),
  body()
    .custom((_, { req }) => req.body.quantity !== undefined || req.body.price !== undefined)
    .withMessage("Provide quantity or price"),
];

const idRule = [param("entryId").isMongoId().withMessage("Invalid list entry")];

router.get("/current", c.getCurrentList);
router.post("/current/items", addRules, validate, c.addItem);
router.patch("/current/items/:entryId", updateRules, validate, c.updateItem);
router.delete("/current/items/:entryId", idRule, validate, c.removeItem);
router.delete("/current/items", c.clearList);

module.exports = router;