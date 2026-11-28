
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const BloodRequest = require("../models/BloodRequest");
const authMiddleware = require("../middleware/authMiddleware");

// ADMIN ACCESS CHECK
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only admins can access this feature"
        });
    }

    next();
};

// ADMIN DASHBOARD STATISTICS
router.get("/dashboard", authMiddleware, adminOnly, async (req, res) => {
    try {
        const totalDonors = await User.countDocuments({ role: "donor" });
        const totalHospitals = await User.countDocuments({ role: "hospital" });
        const totalRequests = await BloodRequest.countDocuments();
        const pendingRequests = await BloodRequest.countDocuments({ status: "Pending" });
        const completedRequests = await BloodRequest.countDocuments({ status: "Completed" });

        res.status(200).json({
            message: "Admin dashboard data fetched successfully",
            statistics: {
                totalDonors,
                totalHospitals,
                totalRequests,
                pendingRequests,
                completedRequests
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET ALL DONORS
router.get("/donors", authMiddleware, adminOnly, async (req, res) => {
    try {
        const donors = await User.find({ role: "donor" })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Donors fetched successfully",
            count: donors.length,
            donors
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET ALL HOSPITALS
router.get("/hospitals", authMiddleware, adminOnly, async (req, res) => {
    try {
        const hospitals = await User.find({ role: "hospital" })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Hospitals fetched successfully",
            count: hospitals.length,
            hospitals
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET ALL BLOOD REQUESTS
router.get("/requests", authMiddleware, adminOnly, async (req, res) => {
    try {
        const requests = await BloodRequest.find()
            .populate("hospital", "name email city phone")
            .populate("responses.donor", "name email bloodGroup city phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Blood requests fetched successfully",
            count: requests.length,
            requests
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// MARK BLOOD REQUEST AS COMPLETED
router.patch("/requests/:id/status", authMiddleware, adminOnly, async (req, res) => {
    try {
        const request = await BloodRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Blood request not found"
            });
        }

        if (request.status === "Completed") {
            return res.status(400).json({
                message: "Request is already completed"
            });
        }

        const hasAcceptedDonor = request.responses.some(
            response => response.status === "Accepted"
        );

        if (!hasAcceptedDonor) {
            return res.status(400).json({
                message: "Request cannot be completed without an accepted donor"
            });
        }

        request.status = "Completed";
        await request.save();

        res.status(200).json({
            message: "Blood request marked as completed successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;

