
const express = require("express");
const router = express.Router();

const BloodRequest = require("../models/BloodRequest");
const authMiddleware = require("../middleware/authMiddleware");

// CREATE BLOOD REQUEST - HOSPITAL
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

        const validGroups = [
            "A+", "A-", "B+", "B-",
            "AB+", "AB-", "O+", "O-"
        ];

        if (!validGroups.includes(bloodGroup)) {
            return res.status(400).json({
                message: "Invalid blood group"
            });
        }

        const unitCount = Number(units);

        if (!Number.isInteger(unitCount) || unitCount < 1) {
            return res.status(400).json({
                message: "Units must be a positive whole number"
            });
        }

        const request = await BloodRequest.create({
            hospital: req.user.id,
            bloodGroup,
            units: unitCount,
            city: city.trim(),
            urgency: urgency || "Medium"
        });

        res.status(201).json({
            message: "Blood request created successfully",
            request
        });

    } catch (error) {
        console.error("CREATE REQUEST ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
});


// GET HOSPITAL'S OWN REQUESTS
router.get("/my-requests", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "hospital") {
            return res.status(403).json({
                message: "Only hospitals can view their requests"
            });
        }

        const requests = await BloodRequest.find({
            hospital: req.user.id
        })
            .populate("responses.donor", "name bloodGroup city phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Hospital requests fetched successfully",
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("MY REQUESTS ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
});


// GET AVAILABLE REQUESTS - DONOR
router.get("/available", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can view available requests"
            });
        }

        const requests = await BloodRequest.find({
            status: "Pending"
        })
            .populate("hospital", "name city")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Available requests fetched successfully",
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("AVAILABLE REQUESTS ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
