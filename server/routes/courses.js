// Course routes: anyone can browse, only admins can change
const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Make user text safe to use inside a search pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Only these fields can be set from the request body
const pickFields = (body) => ({
    title: body.title,
    description: body.description,
    category: body.category,
    level: body.level,
    instructor: body.instructor,
    lessons: body.lessons,
});

// GET /api/courses?q=react&category=Web&level=Beginner
router.get("/", async (req, res) => {
    try {
        const { q, category, level } = req.query;
        const filter = {};

        if (q) {
            const pattern = new RegExp(escapeRegex(String(q)), "i");
            filter.$or = [{ title: pattern }, { description: pattern }, { instructor: pattern }];
        }
        if (category) filter.category = String(category);
        if (level) filter.level = String(level);

        const courses = await Course.find(filter).sort({ createdAt: -1 });
        res.json({ courses });
    } catch (err) {
        console.error("List courses failed:", err.message);
        res.status(500).json({ error: "Could not load courses." });
    }
});

// GET /api/courses/:id
router.get("/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: "Invalid course id." });
    }
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ error: "Course not found." });
        res.json({ course });
    } catch (err) {
        console.error("Get course failed:", err.message);
        res.status(500).json({ error: "Could not load the course." });
    }
});

// POST /api/courses (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
    try {
        const course = await Course.create({ ...pickFields(req.body), createdBy: req.user._id });
        res.status(201).json({ course });
    } catch (err) {
        if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
        console.error("Create course failed:", err.message);
        res.status(500).json({ error: "Could not create the course." });
    }
});

// PUT /api/courses/:id (admin only)
// When editing lessons, send each lesson's _id back so student progress is kept
router.put("/:id", protect, adminOnly, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: "Invalid course id." });
    }
    try {
        const fields = pickFields(req.body);
        // Remove fields that were not sent, so they are not erased
        Object.keys(fields).forEach((key) => fields[key] === undefined && delete fields[key]);

        const course = await Course.findByIdAndUpdate(req.params.id, fields, {
            new: true,
            runValidators: true,
        });
        if (!course) return res.status(404).json({ error: "Course not found." });
        res.json({ course });
    } catch (err) {
        if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
        console.error("Update course failed:", err.message);
        res.status(500).json({ error: "Could not update the course." });
    }
});

// DELETE /api/courses/:id (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: "Invalid course id." });
    }
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ error: "Course not found." });
        // Remove enrollments of this course too
        await Enrollment.deleteMany({ course: course._id });
        res.json({ success: true });
    } catch (err) {
        console.error("Delete course failed:", err.message);
        res.status(500).json({ error: "Could not delete the course." });
    }
});

module.exports = router;