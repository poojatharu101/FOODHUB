
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Welcome to Foodhub Backend!");
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Foodhub API is Working!"
    });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Food Routes
app.use("/api/foods", foodRoutes);

// Order Routes
app.use("/api/orders", orderRoutes);

// User Routes
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Foodhub Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server failed:", error.message);
        process.exit(1);
    }
};

startServer();
