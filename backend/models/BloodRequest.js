
const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
    {
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        bloodGroup: {
            type: String,
            required: true,
            enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
        },

        units: {
            type: Number,
            required: true,
            min: 1
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        urgency: {
            type: String,
            enum: ["Low", "Medium", "High", "Critical"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: ["Pending", "Fulfilled", "Cancelled"],
            default: "Pending"
        },

        responses: [
            {
                donor: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },

                status: {
                    type: String,
                    enum: ["Accepted", "Rejected"],
                    required: true
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
