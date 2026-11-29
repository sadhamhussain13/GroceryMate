const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

// POST /api/auth/signup
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const user = await User.create({ name, email, password });
    res.status(201).json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    // Same message for both cases so attackers can't tell which emails exist
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ user: userResponse(req.user) });
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  // Always the same response, whether or not the email exists
  const genericResponse = {
    message: "If that email is registered, a reset link has been sent.",
  };

  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.json(genericResponse);

    const rawToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "GroceryMate: reset your password",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
            <h2 style="color:#15803d">GroceryMate</h2>
            <p>Hi ${user.name},</p>
            <p>We received a request to reset your password. Click the button below. This link is valid for 30 minutes.</p>
            <p>
              <a href="${resetUrl}"
                 style="background:#16a34a;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">
                Reset password
              </a>
            </p>
            <p style="color:#6b7280;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
          </div>`,
      });
    } catch (mailErr) {
      // Clean up the token if the mail failed
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      console.error("Email send failed:", mailErr.message);
      return res
        .status(500)
        .json({ message: "Could not send email. Please try again later." });
    }

    res.json(genericResponse);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return res
        .status(400)
        .json({ message: "Reset link is invalid or has expired" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful. Please log in." });
  } catch (err) {
    next(err);
  }
};