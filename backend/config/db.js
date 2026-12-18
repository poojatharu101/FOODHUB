const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/FOODHUB");

        console.log("MongoDB Connected Successfully!");
        console.log("Database: FOODHUB");

    } catch (error) {
        console.log("Database Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;