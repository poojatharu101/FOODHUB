
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/Order");
const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// PLACE ORDER - logged-in user
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { items, deliveryAddress, phone } = req.body;

        // Required fields validation
        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            !deliveryAddress?.trim() ||
            !phone?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (items.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Maximum 50 food items are allowed."
            });
        }

        if (
            typeof deliveryAddress !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery address or phone."
            });
        }

        if (deliveryAddress.trim().length < 5 || phone.trim().length < 7) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid address and phone number."
            });
        }

        let totalAmount = 0;
        const orderItems = [];
        const usedFoodIds = new Set();

        for (const item of items) {

            if (
                !item ||
                !mongoose.isValidObjectId(item.food)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid food ID."
                });
            }

            if (usedFoodIds.has(item.food.toString())) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate food items are not allowed."
                });
            }

            usedFoodIds.add(item.food.toString());

            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity < 1 ||
                quantity > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid food quantity."
                });
            }

            const food = await Food.findById(item.food);

            if (!food) {
                return res.status(404).json({
                    success: false,
                    message: "Food not found."
                });
            }

            if (!food.available) {
                return res.status(400).json({
                    success: false,
                    message: `${food.name} is not available.`
                });
            }

            totalAmount += food.price * quantity;

            orderItems.push({
                food: food._id,
                quantity,
                price: food.price
            });
        }

        if (!Number.isFinite(totalAmount)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order total."
            });
        }

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            deliveryAddress: deliveryAddress.trim(),
            phone: phone.trim()
        });

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET MY ORDERS - logged-in user
router.get("/my-orders", authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).populate("items.food", "name price image");

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET ALL ORDERS - admin only
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("items.food", "name price");

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE ORDER STATUS - admin only
router.put("/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const { status } = req.body;

        const allowedStatus = [
            "pending",
            "confirmed",
            "preparing",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;