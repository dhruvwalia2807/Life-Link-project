
const express = require("express");
const router = express.Router();

const BloodRequest = require("../models/BloodRequest");
const authMiddleware = require("../middleware/authMiddleware");

// Donor accepts or rejects a blood request
router.post("/:id/respond", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can respond to requests"
            });
        }

        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Accepted or Rejected"
            });
        }

        const request = await BloodRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Blood request not found"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This request is no longer pending"
            });
        }

        const alreadyResponded = request.responses.some(
            response => response.donor.toString() === req.user.id
        );

        if (alreadyResponded) {
            return res.status(400).json({
                message: "You have already responded to this request"
            });
        }

        request.responses.push({
            donor: req.user.id,
            status
        });

        await request.save();

        res.status(200).json({
            message: `Request ${status.toLowerCase()} successfully`,
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
