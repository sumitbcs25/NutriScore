const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

const foodRoutes = require("./routes/foodRoutes");

app.use(cors());
app.use(express.json());
app.use("/api/foods", foodRoutes);

// Connect database
connectDB();
// Test API connection
app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        message: "Frontend and Backend Connected Successfully!"
    });

});

app.get("/", (req, res) => {
    res.send("NutriScore Backend is Running!");
});

const PORT = process.env.PORT || 5000;

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "NutriScore API is working!"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});