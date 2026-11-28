const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema({
    hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    bloodGroup: {
        type: String,
        required: true
    },

    units: {
        type: Number,
        required: true,
        min: 1
    },

    city: {
        type: String,
        required: true
    },

    urgency: {
        type: String,
        enum: ["Low", "Medium", "High", "Critical"],
        default: "Medium"
    },

    responses: [{
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    status: {
        type: String,
        enum: ["Accepted", "Rejected"]
    },
    respondedAt: {
        type: Date,
        default: Date.now
    }
}],
    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected", "Completed"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
