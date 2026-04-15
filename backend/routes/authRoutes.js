const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const verifyToken = require("../middleware/auth");

router.post("/register", async (req, res) => {
  try {
    const { mobile, pin, name } = req.body;
    const existing = await User.findOne({ mobile });
    if (existing) return res.status(400).json({ message: "This mobile is already registered!" });
    const hash = await bcrypt.hash(pin, 10);
    const user = new User({ mobile, pin: hash, name });
    await user.save();
    res.status(201).json({ message: "Registration successful! Please login." });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { mobile, pin } = req.body;
    const user = await User.findOne({ mobile });
    if (!user) return res.status(404).json({ message: "User not found. Please register." });
    const match = await bcrypt.compare(pin, user.pin);
    if (!match) return res.status(401).json({ message: "Wrong PIN. Please try again." });
    const token = jwt.sign(
      { id: user._id, mobile: user.mobile, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(200).json({ message: "Login successful!", token, user: { id: user._id, mobile: user.mobile, name: user.name } });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.put("/update", verifyToken, async (req, res) => {
  try {
    const { name, mobile, currentPin, newPin } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    user.name = name || user.name;
    user.mobile = mobile || user.mobile;
    if (currentPin && newPin) {
      const match = await bcrypt.compare(currentPin, user.pin);
      if (!match) return res.status(401).json({ message: "Current PIN is wrong." });
      user.pin = await bcrypt.hash(newPin, 10);
    }
    await user.save();
    res.status(200).json({ message: "Profile updated successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;