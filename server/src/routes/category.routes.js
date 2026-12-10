const express = require("express");
const { param } = require("express-validator");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const c = require("../controllers/category.controller");

const router = express.Router();
router.use(auth);

const idRule = param("id").isMongoId().withMessage("Invalid category id");

router.get("/", c.getCategories);
router.get("/:id/items", [idRule], validate, c.getCategoryItems);
router.delete("/:id", [idRule], validate, c.deleteCategory);

module.exports = router;