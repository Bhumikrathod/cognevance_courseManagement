// Entry point of the backend
// Use public DNS servers so the MongoDB Atlas address can be resolved
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const app = express();

// Needed on Render so rate limiting sees the real visitor IP
app.set("trust proxy", 1);

app.use(helmet()); // Adds safe security headers
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Health check: open /api/health in the browser to test the server
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/courses", require("./routes/courses"));
app.use("/api/enrollments", require("./routes/enrollments"));
app.use("/api/admin", require("./routes/admin"));

const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => console.error("MongoDB connection failed:", err.message));