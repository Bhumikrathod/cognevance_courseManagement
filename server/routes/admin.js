// Admin analytics: numbers for the dashboard
const express = require("express");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/admin/stats
router.get("/stats", protect, adminOnly, async (req, res) => {
    try {
        const [students, courses, enrollments] = await Promise.all([
            User.countDocuments({ role: "student" }),
            Course.find(),
            Enrollment.find(),
        ]);

        // One entry per course, filled while we go through the enrollments
        const perCourse = new Map(
            courses.map((c) => [
                String(c._id),
                {
                    id: c._id,
                    title: c.title,
                    lessonIds: c.lessons.map((l) => String(l._id)),
                    enrolled: 0,
                    completed: 0,
                    percentSum: 0,
                },
            ])
        );

        for (const e of enrollments) {
            const stat = perCourse.get(String(e.course));
            if (!stat) continue; // The course was deleted
            // Count only lessons that still exist in the course
            const done = e.completedLessons.filter((id) => stat.lessonIds.includes(String(id))).length;
            const percent = stat.lessonIds.length ? Math.round((done / stat.lessonIds.length) * 100) : 0;
            stat.enrolled += 1;
            stat.percentSum += percent;
            if (percent === 100) stat.completed += 1;
        }

        const all = [...perCourse.values()];
        const totalEnrollments = all.reduce((sum, s) => sum + s.enrolled, 0);
        const totalPercent = all.reduce((sum, s) => sum + s.percentSum, 0);

        res.json({
            students,
            courses: courses.length,
            enrollments: totalEnrollments,
            completions: all.reduce((sum, s) => sum + s.completed, 0),
            avgProgress: totalEnrollments ? Math.round(totalPercent / totalEnrollments) : 0,
            perCourse: all
                .map((s) => ({
                    id: s.id,
                    title: s.title,
                    enrolled: s.enrolled,
                    completed: s.completed,
                    avgProgress: s.enrolled ? Math.round(s.percentSum / s.enrolled) : 0,
                }))
                .sort((a, b) => b.enrolled - a.enrolled),
        });
    } catch (err) {
        console.error("Stats failed:", err.message);
        res.status(500).json({ error: "Could not load statistics." });
    }
});

module.exports = router;