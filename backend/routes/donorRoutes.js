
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

        return res.status(200).json({ user });

    } catch (error) {
        console.error("GET DONOR PROFILE ERROR:", error);

        return res.status(500).json({
            message: "Unable to fetch donor profile"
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

        const allowedFields = [
            "bloodGroup",
            "city",
            "phone",
            "address",
            "available"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid profile fields provided"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error("UPDATE DONOR PROFILE ERROR:", error);

        return res.status(500).json({
            message: "Unable to update donor profile"
        });
    }
});


// GET ALL AVAILABLE DONORS (HOSPITAL / ADMIN)
router.get("/all", authMiddleware, async (req, res) => {
    try {
        if (!["hospital", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const donors = await User.find({
            role: "donor",
            available: true
        }).select("-password");

        return res.status(200).json({
            count: donors.length,
            donors
        });

    } catch (error) {
        console.error("GET DONORS ERROR:", error);

        return res.status(500).json({
            message: "Unable to fetch donors"
        });
    }
});

module.exports = router;
