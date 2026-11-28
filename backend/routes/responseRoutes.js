const express = require("express");
const router = express.Router();

const BloodRequest = require("../models/BloodRequest");
const authMiddleware = require("../middleware/authMiddleware");

// DONOR ACCEPT OR REJECT REQUEST
router.post("/:id/respond", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can respond to blood requests"
            });
        }

        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Accepted or Rejected"
            });
        }

        const bloodRequest = await BloodRequest.findById(req.params.id);

        if (!bloodRequest) {
            return res.status(404).json({
                message: "Blood request not found"
            });
        }

        if (bloodRequest.status !== "Pending") {
            return res.status(400).json({
                message: "This blood request is no longer pending"
            });
        }

        const alreadyResponded = bloodRequest.responses.some(
            (response) =>
                response.donor.toString() === req.user.id
        );

        if (alreadyResponded) {
            return res.status(400).json({
                message: "You have already responded to this request"
            });
        }

        bloodRequest.responses.push({
            donor: req.user.id,
            status
        });

        await bloodRequest.save();

        res.status(200).json({
            message: `Blood request ${status.toLowerCase()} successfully`,
            response: {
                requestId: bloodRequest._id,
                status
            }
        });

    } catch (error) {
        console.error("Response Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;