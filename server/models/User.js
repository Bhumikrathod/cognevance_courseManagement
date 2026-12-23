// Defines how a user (student or admin) is stored in MongoDB
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        // select: false keeps the password out of normal queries
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["student", "admin"], default: "student" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);