// Middleware that protects routes using the JWT token
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Only logged-in users can pass
async function protect(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ error: "Please log in first." });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) return res.status(401).json({ error: "User no longer exists." });
        req.user = user; // Available in the next handlers
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token." });
    }
}

// Only admins can pass (use after protect)
function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access only." });
    }
    next();
}

module.exports = { protect, adminOnly };