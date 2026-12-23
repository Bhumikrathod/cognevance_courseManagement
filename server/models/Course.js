// Defines how a course and its lessons are stored in MongoDB
const mongoose = require("mongoose");

// Each course has many lessons stored inside it
const lessonSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 150 },
    duration: { type: Number, default: 10, min: 1 }, // Minutes
    videoUrl: { type: String, trim: true, default: "" },
});

const courseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 150 },
        description: { type: String, required: true, trim: true, maxlength: 2000 },
        category: { type: String, required: true, trim: true },
        level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
        instructor: { type: String, required: true, trim: true },
        lessons: [lessonSchema],
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);