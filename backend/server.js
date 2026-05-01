const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const analyzeRoute = require("./routes/analyzeRoute");
const explainRoute = require("./routes/explainRoute");

const app = express();
const PORT = process.env.PORT || 5000;
console.log("🔑 Gemini API Key loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");

// Middleware
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiter — 30 requests per minute per IP for the analyze endpoint
const analyzeLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "Too many requests. Please wait a moment and try again." },
});

// Rate limiter — 30 requests per minute per IP for the explain endpoint
const explainLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "Too many requests. Please wait a moment and try again." },
});

// Routes
app.use("/api/analyze", analyzeLimiter, analyzeRoute);
app.use("/api/explain", explainLimiter, explainRoute);

// Health check endpoint
app.get("/", (req, res) => {
    res.json({
        message: "AI Object Learning API is running!",
        version: "1.0.0",
        endpoints: {
            analyze: "POST /api/analyze",
            explain: "POST /api/explain",
        },
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled Error:", err.message);
    res.status(500).json({
        success: false,
        error: err.message || "Internal server error",
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
    console.log(`📡 API endpoint: POST http://localhost:${PORT}/api/analyze`);
    console.log(`📡 API endpoint: POST http://localhost:${PORT}/api/explain`);
});
