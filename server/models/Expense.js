
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true,
        trim: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01
    },

    paidBy: {
        type: String,
        required: true,
        trim: true
    },

    date: {
        type: Date,
        default: Date.now
    },

    // Group to which this expense belongs
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Group",
        required: true
    }
});

module.exports = mongoose.model("Expense", expenseSchema);
