
const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const Person = require("../models/Person");

// GET: Get all expenses, newest first
router.get("/", async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Add an expense
router.post("/", async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (amount === undefined || amount === null ||
            amount === "" || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !paidBy.trim()) {
            return res.status(400).json({
                message: "Paid by is required"
            });
        }

        const person = await Person.findOne({ name: paidBy.trim() });

        if (!person) {
            return res.status(400).json({
                message: "Person does not exist"
            });
        }

        const expense = new Expense({
            description: description.trim(),
            amount: Number(amount),
            paidBy: person.name
        });

        await expense.save();

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT: Edit an expense
router.put("/:id", async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        const { description, amount, paidBy } = req.body;

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (amount === undefined || amount === null ||
            amount === "" || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !paidBy.trim()) {
            return res.status(400).json({
                message: "Paid by is required"
            });
        }

        const person = await Person.findOne({ name: paidBy.trim() });

        if (!person) {
            return res.status(400).json({
                message: "Person does not exist"
            });
        }

        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            {
                description: description.trim(),
                amount: Number(amount),
                paidBy: person.name
            },
            { new: true, runValidators: true }
        );

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE: Delete an expense
router.delete("/:id", async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        const expense = await Expense.findByIdAndDelete(req.params.id);

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
