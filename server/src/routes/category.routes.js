const express = require("express");
const auth = require("../middleware/auth");
const { getCategories, getCategoryItems } = require("../controllers/category.controller");

const router = express.Router();
router.use(auth);

router.get("/", getCategories);
router.get("/:id/items", getCategoryItems);

module.exports = router;