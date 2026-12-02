const express = require("express");
const auth = require("../middleware/auth");
const { searchItems } = require("../controllers/item.controller");

const router = express.Router();
router.use(auth);

router.get("/search", searchItems);

module.exports = router;