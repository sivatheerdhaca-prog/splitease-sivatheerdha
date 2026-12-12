
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const peopleRoutes = require("./routes/people");
const expenseRoutes = require("./routes/expenses");

// Test route
app.get("/", (req, res) => {
    res.send("SplitEasy Backend is running!");
});

// API routes
app.use("/api/people", peopleRoutes);
app.use("/api/expenses", expenseRoutes);

// Connect MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(process.env.PORT || 5000, () => {
            console.log(`Server running on port ${process.env.PORT || 5000}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });
