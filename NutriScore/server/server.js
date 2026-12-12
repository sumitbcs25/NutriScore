
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// CORS configuration
const corsOptions = {
    origin: [
        "https://nutri-score-zeta.vercel.app",
        "http://localhost:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// API routes
const foodRoutes = require("./routes/foodRoutes");

app.use("/api/foods", foodRoutes);

// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Frontend and Backend Connected Successfully!"
    });
});

// Backend homepage
app.get("/", (req, res) => {
    res.send("NutriScore Backend is Running!");
});

// Connect MongoDB
connectDB();

// Server configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
