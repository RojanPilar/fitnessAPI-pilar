require('dotenv').config();

// index.js - Main Application Entry Point

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/user");
const workoutRoutes = require("./routes/workout");

const app = express();

// ── Middleware ─────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────
app.use("/users", userRoutes);
app.use("/workouts", workoutRoutes);

// ── Database Connection ────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("Database connection error:", err));

// ── Server Activation (ADD THIS PART) ──────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`API is now online on port ${PORT}`);
});

module.exports = { app, mongoose };
