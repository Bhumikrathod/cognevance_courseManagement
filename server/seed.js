// Creates the admin account and sample courses. Run with: npm run seed
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");

const sampleCourses = [
    {
        title: "React for Beginners",
        description: "Learn components, props, state and hooks by building small projects.",
        category: "Web Development",
        level: "Beginner",
        instructor: "Admin",
        lessons: [
            { title: "What is React?", duration: 10 },
            { title: "Components and Props", duration: 20 },
            { title: "State and Events", duration: 25 },
            { title: "Hooks: useState and useEffect", duration: 30 },
        ],
    },
    {
        title: "Node.js and Express APIs",
        description: "Build REST APIs with routes, middleware and MongoDB.",
        category: "Backend",
        level: "Intermediate",
        instructor: "Admin",
        lessons: [
            { title: "Node.js basics", duration: 15 },
            { title: "Express routing", duration: 20 },
            { title: "Connecting MongoDB", duration: 25 },
            { title: "Authentication with JWT", duration: 30 },
        ],
    },
    {
        title: "JavaScript Essentials",
        description: "Variables, functions, arrays, objects and async code.",
        category: "Programming",
        level: "Beginner",
        instructor: "Admin",
        lessons: [
            { title: "Variables and types", duration: 10 },
            { title: "Functions", duration: 15 },
            { title: "Arrays and objects", duration: 20 },
        ],
    },
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    // Admin account
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    let admin = await User.findOne({ email });
    if (admin) {
        console.log("Admin already exists:", email);
    } else {
        const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
        admin = await User.create({ name: "Admin", email, password, role: "admin" });
        console.log("Admin created:", email);
    }

    // Sample courses, only when there are none yet
    if ((await Course.countDocuments()) === 0) {
        await Course.insertMany(sampleCourses.map((c) => ({ ...c, createdBy: admin._id })));
        console.log("Sample courses created:", sampleCourses.length);
    } else {
        console.log("Courses already exist, skipping.");
    }

    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
});