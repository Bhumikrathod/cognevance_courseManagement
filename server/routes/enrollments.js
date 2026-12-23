// Enrollment routes: students join courses and track progress
const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Calculates how many lessons are done and the percentage
function getProgress(course, completedLessons) {
    const total = course.lessons.length;
    const lessonIds = course.lessons.map((l) => String(l._id));
    // Count only lessons that still exist in the course
    const done = completedLessons.filter((id) => lessonIds.includes(String(id))).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

// POST /api/enrollments  body: { courseId }
router.post("/", protect, async (req, res) => {
    const { courseId } = req.body;
    if (!mongoose.isValidObjectId(courseId)) {
        return res.status(400).json({ error: "Invalid course id." });
    }
    try {
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ error: "Course not found." });

        const enrollment = await Enrollment.create({ user: req.user._id, course: course._id });
        res.status(201).json({ enrollment: { id: enrollment._id, progress: getProgress(course, []) } });
    } catch (err) {
        // 11000 means the unique index blocked a duplicate enrollment
        if (err.code === 11000) return res.status(409).json({ error: "You are already enrolled." });
        console.error("Enroll failed:", err.message);
        res.status(500).json({ error: "Could not enroll." });
    }
});

// GET /api/enrollments/mine - all courses of the logged-in student with progress
router.get("/mine", protect, async (req, res) => {
    try {
        const list = await Enrollment.find({ user: req.user._id })
            .populate("course")
            .sort({ createdAt: -1 });

        const enrollments = list
            .filter((e) => e.course) // Skip enrollments whose course was deleted
            .map((e) => ({
                id: e._id,
                updatedAt: e.updatedAt, // Used as the completion date on the certificate
                course: e.course,
                completedLessons: e.completedLessons,
                progress: getProgress(e.course, e.completedLessons),
            }));

        res.json({ enrollments });
    } catch (err) {
        console.error("Load enrollments failed:", err.message);
        res.status(500).json({ error: "Could not load your courses." });
    }
});

// PATCH /api/enrollments/:courseId/lessons/:lessonId - mark done or undo
router.patch("/:courseId/lessons/:lessonId", protect, async (req, res) => {
    const { courseId, lessonId } = req.params;
    if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(lessonId)) {
        return res.status(400).json({ error: "Invalid id." });
    }
    try {
        const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
        if (!enrollment) return res.status(404).json({ error: "You are not enrolled in this course." });

        const course = await Course.findById(courseId);
        if (!course || !course.lessons.id(lessonId)) {
            return res.status(404).json({ error: "Lesson not found." });
        }

        // Toggle: remove if already done, otherwise add
        const index = enrollment.completedLessons.findIndex((id) => id.equals(lessonId));
        if (index >= 0) enrollment.completedLessons.splice(index, 1);
        else enrollment.completedLessons.push(lessonId);
        await enrollment.save();

        res.json({ progress: getProgress(course, enrollment.completedLessons) });
    } catch (err) {
        console.error("Update progress failed:", err.message);
        res.status(500).json({ error: "Could not update progress." });
    }
});

// DELETE /api/enrollments/:courseId - leave a course
router.delete("/:courseId", protect, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.courseId)) {
        return res.status(400).json({ error: "Invalid course id." });
    }
    try {
        await Enrollment.deleteOne({ user: req.user._id, course: req.params.courseId });
        res.json({ success: true });
    } catch (err) {
        console.error("Unenroll failed:", err.message);
        res.status(500).json({ error: "Could not leave the course." });
    }
});

module.exports = router;