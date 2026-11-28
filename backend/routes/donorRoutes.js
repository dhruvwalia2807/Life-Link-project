
const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Update Donor Profile
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can update donor profiles"
            });
        }

        const { bloodGroup, city, phone, address, available, lastDonationDate } = req.body;

        const updates = {};

        if (bloodGroup !== undefined) updates.bloodGroup = bloodGroup;
        if (city !== undefined) updates.city = city;
        if (phone !== undefined) updates.phone = phone;
        if (address !== undefined) updates.address = address;
        if (available !== undefined) updates.available = available;
        if (lastDonationDate !== undefined) {
            updates.lastDonationDate = lastDonationDate || null;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Donor profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// Search Donors
router.get("/search", authMiddleware, async (req, res) => {
    try {
        const { bloodGroup, city } = req.query;

        const filter = {
            role: "donor",
            available: true
        };

        if (bloodGroup) {
            filter.bloodGroup = bloodGroup;
        }

        if (city) {
            filter.city = { $regex: city, $options: "i" };
        }

        const donors = await User.find(filter)
            .select("-password -email");

        res.status(200).json({
            message: "Donors fetched successfully",
            count: donors.length,
            donors
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
module.exports = router;

