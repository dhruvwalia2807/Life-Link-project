const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// GET DONOR PROFILE
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can access this profile"
            });
        }

        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        res.status(200).json({ user });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE DONOR PROFILE
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can update their profile"
            });
        }

        const { bloodGroup, city, phone, address, available } = req.body;

        const updates = {};

        if (bloodGroup !== undefined) updates.bloodGroup = bloodGroup;
        if (city !== undefined) updates.city = city;
        if (phone !== undefined) updates.phone = phone;
        if (address !== undefined) updates.address = address;

        if (available !== undefined) {
            if (typeof available !== "boolean") {
                return res.status(400).json({
                    message: "Availability must be true or false"
                });
            }

            updates.available = available;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;