const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const foodRoutes = require("./routes/foodRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/foods", foodRoutes);

// Connect to MongoDB. The connection string is supplied through MONGO_URI.
connectDB();

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "NutriScore API is working!"
  });
});

app.get("/", (req, res) => {
  res.send("NutriScore Backend is Running!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
