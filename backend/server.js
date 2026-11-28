
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const donorRoutes = require("./routes/donorRoutes");
const requestRoutes = require("./routes/requestRoutes");
const responseRoutes = require("./routes/responseRoutes");
const adminRoutes = require("./routes/adminRoutes");
require("dotenv").config();
console.log("JWT SECRET LOADED:", !!process.env.JWT_SECRET);

const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("LifeLink Backend is Running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);
    
// Donor routes
app.use("/api/donor", donorRoutes);

// Blood Request routes
app.use("/api/requests", requestRoutes);
app.use("/api/responses", responseRoutes);
app.use("/api/admin", adminRoutes);

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`LifeLink server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server Error:", error.message);
    }
}

startServer();


