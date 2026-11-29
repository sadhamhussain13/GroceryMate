const express = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");

const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const c = require("../controllers/auth.controller");

const router = express.Router();

// Limit auth attempts: 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts. Please try again later." },
});

const passwordRule = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters")
  .matches(/[A-Za-z]/)
  .withMessage("Password must contain a letter")
  .matches(/\d/)
  .withMessage("Password must contain a number");

router.post(
  "/signup",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be 2 to 50 characters"),
    body("email").isEmail().withMessage("Enter a valid email").normalizeEmail(),
    passwordRule,
  ],
  validate,
  c.signup
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Enter a valid email").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  c.login
);

router.get("/me", auth, c.getMe);

router.post(
  "/forgot-password",
  authLimiter,
  [body("email").isEmail().withMessage("Enter a valid email").normalizeEmail()],
  validate,
  c.forgotPassword
);

router.post(
  "/reset-password/:token",
  authLimiter,
  [passwordRule],
  validate,
  c.resetPassword
);

module.exports = router;