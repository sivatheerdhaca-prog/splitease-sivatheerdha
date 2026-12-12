
const express = require("express");
const router = express.Router();

const Person = require("../models/Person");
const Expense = require("../models/Expense");

// GET: Get all people
router.get("/", async (req, res) => {
    try {
        const people = await Person.find();
        res.status(200).json(people);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Add a person
router.post("/", async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name) {
            return res.status(400).json({
                message: "Person name is required"
            });
        }

        const existingPerson = await Person.findOne({
            name: { $regex: `^${name}$`, $options: "i" }
        });

        if (existingPerson) {
            return res.status(400).json({
                message: "This person already exists"
            });
        }

        const person = new Person({ name });
        await person.save();

        res.status(201).json(person);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE: Delete a person and their expenses
router.delete("/:id", async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                message: "Invalid person ID"
            });
        }

        const person = await Person.findByIdAndDelete(req.params.id);

        if (!person) {
            return res.status(404).json({
                message: "Person not found"
            });
        }

        await Expense.deleteMany({ paidBy: person.name });

        res.status(200).json({
            message: "Person and their expenses deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
