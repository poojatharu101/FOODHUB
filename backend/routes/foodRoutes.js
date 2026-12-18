const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// FOOD INPUT VALIDATION
const validateFood = (food) => {
    const { name, description, price, category } = food;

    if (
        !name?.trim() ||
        !description?.trim() ||
        !category?.trim() ||
        price === undefined ||
        price === null ||
        price === ""
    ) {
        return "Name, description, price and category are required.";
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return "Price must be a valid non-negative number.";
    }

    return null;
};

// GET ALL FOODS - PUBLIC
router.get("/", async (req, res) => {
    try {
        const foods = await Food.find();

        res.status(200).json({
            success: true,
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET SINGLE FOOD - PUBLIC
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID."
            });
        }

        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found."
            });
        }

        res.status(200).json({
            success: true,
            food
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD SINGLE FOOD - ADMIN ONLY
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const validationError = validateFood(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            name,
            description,
            price,
            category,
            image,
            available
        } = req.body;

        const food = await Food.create({
            name: name.trim(),
            description: description.trim(),
            price: Number(price),
            category: category.trim(),
            image: image || "",
            available: available === undefined ? true : available
        });

        res.status(201).json({
            success: true,
            message: "Food added successfully!",
            food
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// ADD MULTIPLE FOODS - ADMIN ONLY
router.post("/bulk", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { foods } = req.body;

        if (!Array.isArray(foods) || foods.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid foods array."
            });
        }

        if (foods.length > 100) {
            return res.status(400).json({
                success: false,
                message: "You can add maximum 100 foods at once."
            });
        }

        for (let i = 0; i < foods.length; i++) {
            const validationError = validateFood(foods[i] || {});

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: `Food at position ${i + 1}: ${validationError}`
                });
            }
        }

        const cleanFoods = foods.map(food => ({
            name: food.name.trim(),
            description: food.description.trim(),
            price: Number(food.price),
            category: food.category.trim(),
            image: food.image || "",
            available: food.available === undefined ? true : food.available
        }));

        const newFoods = await Food.insertMany(cleanFoods);

        res.status(201).json({
            success: true,
            message: "Foods added successfully!",
            count: newFoods.length,
            foods: newFoods
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE FOOD - ADMIN ONLY
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID."
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "available"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide fields to update."
            });
        }

        if (
            updateData.name !== undefined &&
            (typeof updateData.name !== "string" || !updateData.name.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Food name cannot be empty."
            });
        }

        if (
            updateData.description !== undefined &&
            (typeof updateData.description !== "string" || !updateData.description.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Description cannot be empty."
            });
        }

        if (
            updateData.category !== undefined &&
            (typeof updateData.category !== "string" || !updateData.category.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Category cannot be empty."
            });
        }

        if (updateData.price !== undefined) {
            const price = Number(updateData.price);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a valid non-negative number."
                });
            }

            updateData.price = price;
        }

        if (
            updateData.available !== undefined &&
            typeof updateData.available !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "Available must be true or false."
            });
        }

        if (updateData.name !== undefined) {
            updateData.name = updateData.name.trim();
        }

        if (updateData.description !== undefined) {
            updateData.description = updateData.description.trim();
        }

        if (updateData.category !== undefined) {
            updateData.category = updateData.category.trim();
        }

        const food = await Food.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Food updated successfully!",
            food
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE FOOD - ADMIN ONLY
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID."
            });
        }

        const food = await Food.findByIdAndDelete(req.params.id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Food deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;