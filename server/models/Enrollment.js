// Connects a student to a course and remembers which lessons are done
const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
    },
    { timestamps: true }
);

// A student can enroll in the same course only once
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("Enrollment", enrollmentSchema);