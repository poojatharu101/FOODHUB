const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const resetPassword = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/foodhub");

        const email = "admin@gmail.com";
        const newPassword = "Foodhub@12345";

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const result = await mongoose.connection.collection("users").updateOne(
            { email: email },
            {
                $set: {
                    password: hashedPassword,
                    role: "admin"
                }
            }
        );

        if (result.matchedCount === 0) {
            console.log("Admin account not found!");
        } else {
            console.log("Admin password reset successfully!");
            console.log("Email:", email);
            console.log("New Password:", newPassword);
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();