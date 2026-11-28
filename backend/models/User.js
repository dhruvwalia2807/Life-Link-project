
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["donor", "hospital", "admin"],
        default: "donor"
    },

    bloodGroup: {
        type: String,
        default: ""
    },

    city: {
        type: String,
        default: ""
    },

    phone: {
        type: String,
        default: ""
    },

    address: {
        type: String,
        default: ""
    },

    available: {
        type: Boolean,
        default: true
    },

    lastDonationDate: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
