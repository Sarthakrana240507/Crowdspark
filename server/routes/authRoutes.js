const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const MAX_FAILED_ATTEMPTS = 3;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

//POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "backer",
    });

    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("❌ Register error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // If a lock is active, check whether it has expired yet.
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingMs = user.lockUntil.getTime() - Date.now();
      const remainingMinutes = Math.ceil(remainingMs / 60000);

      return res.status(423).json({
        message:
          "Too many failed login attempts. Your account has been temporarily locked. Please try again after 15 minutes.",
        locked: true,
        remainingMinutes,
        lockUntil: user.lockUntil,
      });
    }

    // Lock has expired (or never existed) — make sure the counter is reset
    // before evaluating this attempt.
    if (user.lockUntil && user.lockUntil <= new Date()) {
      user.failedAttempts = 0;
      user.lockUntil = null;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;

      let lockedNow = false;
      if (user.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
        lockedNow = true;
      }

      await user.save();

      if (lockedNow) {
        return res.status(423).json({
          message:
            "Too many failed login attempts. Your account has been temporarily locked. Please try again after 15 minutes.",
          locked: true,
          remainingMinutes: 15,
          lockUntil: user.lockUntil,
        });
      }

      const attemptsLeft = MAX_FAILED_ATTEMPTS - user.failedAttempts;
      return res.status(401).json({
        message: `Invalid email or password. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} remaining before your account is locked.`,
        attemptsLeft,
      });
    }

    // Successful login — reset the failed-attempt counter.
    user.failedAttempts = 0;
    user.lockUntil = null;
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
