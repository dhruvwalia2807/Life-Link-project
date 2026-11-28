
const express = require("express");
const router = express.Router();

const BloodRequest = require("../models/BloodRequest");
const authMiddleware = require("../middleware/authMiddleware");

// 1. Create Blood Request (Hospital Only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "hospital") {
            return res.status(403).json({
                message: "Only hospitals can create blood requests"
            });
        }

        const { bloodGroup, units, city, urgency } = req.body;

        if (!bloodGroup || !units || !city) {
            return res.status(400).json({
                message: "Blood group, units and city are required"
            });
        }

        const request = await BloodRequest.create({
            hospital: req.user.id,
            bloodGroup,
            units,
            city,
            urgency: urgency || "Medium"
        });

        res.status(201).json({
            message: "Blood request created successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 2. Get Hospital's Own Requests
router.get("/my-requests", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "hospital") {
            return res.status(403).json({
                message: "Only hospitals can view their requests"
            });
        }

        const requests = await BloodRequest.find({
            hospital: req.user.id
        }).populate("responses.donor", "name bloodGroup city phone");

        res.status(200).json({
            message: "Hospital requests fetched successfully",
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 3. Get Available Blood Requests (Donor Only)
router.get("/available", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can view available requests"
            });
        }

        const requests = await BloodRequest.find({
            status: "Pending"
        }).populate("hospital", "name city");

        res.status(200).json({
            message: "Available requests fetched successfully",
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


module.exports = router;


