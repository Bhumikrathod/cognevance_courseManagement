// Auth routes: register, login and current user
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const rateLimit = require("express-rate-limit");

// Allow only 20 login or register attempts per IP every 15 minutes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again later." },
});

const router = express.Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Creates a token that is valid for 7 days
const makeToken = (user) =>
    jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Data sent back to the frontend (never includes the password)
const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
});

// POST /api/auth/register - always creates a student
router.post("/register", authLimiter, async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email and password are required." });
    }
    if (!emailPattern.test(email)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    try {
        const exists = await User.findOne({ email: email.toLowerCase() });
        if (exists) return res.status(409).json({ error: "This email is already registered." });

        // Never store plain passwords: hash them first
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashed });

        res.status(201).json({ token: makeToken(user), user: publicUser(user) });
    } catch (err) {
        console.error("Register failed:", err.message);
        res.status(500).json({ error: "Could not create the account." });
    }
});

// POST /api/auth/login
router.post("/login", authLimiter, async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    try {
        // +password is needed because the field is hidden by default
        const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
        const ok = user && (await bcrypt.compare(password, user.password));

        // Same message for both cases so attackers cannot guess emails
        if (!ok) return res.status(401).json({ error: "Invalid email or password." });

        res.json({ token: makeToken(user), user: publicUser(user) });
    } catch (err) {
        console.error("Login failed:", err.message);
        res.status(500).json({ error: "Could not log in." });
    }
});

// GET /api/auth/me - returns the logged-in user
router.get("/me", protect, (req, res) => {
    res.json({ user: publicUser(req.user) });
});

module.exports = router;