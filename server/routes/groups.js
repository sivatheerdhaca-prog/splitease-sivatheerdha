
const express = require("express");

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/auth");
const calculateSettlements = require("../utils/settlements");
const router = express.Router();

// Check whether the logged-in user owns the group
const findOwnedGroup = (groupId, userId) => {
    return Group.findOne({
        _id: groupId,
        owner: userId
    });
};

// GET: Get all groups belonging to logged-in user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const groups = await Group.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json(groups);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch groups"
        });
    }
});

// POST: Create a new group
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { name, members } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Array.isArray(members) ||
            members.length < 2 ||
            members.length > 6 ||
            !members.every(
                member => typeof member === "string" && member.trim()
            )
        ) {
            return res.status(400).json({
                message: "Provide a group name and 2 to 6 valid member names"
            });
        }

        const cleanMembers = members.map(member => member.trim());

        const uniqueMembers = new Set(
            cleanMembers.map(member => member.toLowerCase())
        );

        if (uniqueMembers.size !== cleanMembers.length) {
            return res.status(400).json({
                message: "Member names must be unique"
            });
        }

        const group = await Group.create({
            name: name.trim(),
            owner: req.user.id,
            members: cleanMembers
        });

        res.status(201).json({
            message: "Group created successfully",
            group
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create group"
        });
    }
});

// DELETE: Delete a group and its expenses
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        await Expense.deleteMany({ group: group._id });
        await group.deleteOne();

        res.status(200).json({
            message: "Group and its expenses deleted successfully"
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        res.status(500).json({
            message: "Failed to delete group"
        });
    }
});

// GET: Get expenses belonging to a particular group
router.get("/:id/expenses", authMiddleware, async (req, res) => {
    try {
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        const expenses = await Expense.find({
            group: group._id
        }).sort({ date: -1 });

        res.status(200).json(expenses);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        res.status(500).json({
            message: "Failed to fetch expenses"
        });
    }
});

// POST: Add an expense to a group
router.post("/:id/expenses", authMiddleware, async (req, res) => {
    try {
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        const { description, amount, paidBy, date } = req.body;

        if (
            typeof description !== "string" ||
            !description.trim() ||
            typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            typeof paidBy !== "string" ||
            !paidBy.trim()
        ) {
            return res.status(400).json({
                message: "Valid description, amount and paidBy are required"
            });
        }

        const member = group.members.find(
            name => name.toLowerCase() === paidBy.trim().toLowerCase()
        );

        if (!member) {
            return res.status(400).json({
                message: "paidBy must be a member of this group"
            });
        }

        const expenseData = {
            description: description.trim(),
            amount,
            paidBy: member,
            group: group._id
        };

        if (date !== undefined) {
            const parsedDate = new Date(date);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid expense date"
                });
            }

            expenseData.date = parsedDate;
        }

        const expense = await Expense.create(expenseData);

        res.status(201).json({
            message: "Expense added successfully",
            expense
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        res.status(500).json({
            message: "Failed to add expense"
        });
    }
});

// PUT: Update an expense
router.put("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
    try {
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        const expense = await Expense.findOne({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        const { description, amount, paidBy, date } = req.body;

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    message: "Invalid description"
                });
            }

            expense.description = description.trim();
        }

        if (amount !== undefined) {
            if (
                typeof amount !== "number" ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid amount"
                });
            }

            expense.amount = amount;
        }

        if (paidBy !== undefined) {
            if (typeof paidBy !== "string" || !paidBy.trim()) {
                return res.status(400).json({
                    message: "Invalid paidBy"
                });
            }

            const member = group.members.find(
                name => name.toLowerCase() === paidBy.trim().toLowerCase()
            );

            if (!member) {
                return res.status(400).json({
                    message: "paidBy must be a member of this group"
                });
            }

            expense.paidBy = member;
        }

        if (date !== undefined) {
            const parsedDate = new Date(date);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid expense date"
                });
            }

            expense.date = parsedDate;
        }

        await expense.save();

        res.status(200).json({
            message: "Expense updated successfully",
            expense
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group or expense not found"
            });
        }

        res.status(500).json({
            message: "Failed to update expense"
        });
    }
});

// DELETE: Delete an expense
router.delete("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
    try {
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        const expense = await Expense.findOneAndDelete({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully"
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group or expense not found"
            });
        }

        res.status(500).json({
            message: "Failed to delete expense"
        });
    }
});

// GET: Calculate settlements for a group
router.get("/:id/settlements", authMiddleware, async (req, res) => {
    try {
        // Check group ownership
        const group = await findOwnedGroup(
            req.params.id,
            req.user.id
        );

        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        // Fetch group expenses
        const expenses = await Expense.find({
            group: group._id
        });

        // Calculate total expenses
        const total = expenses.reduce((sum, expense) => {
            return sum + expense.amount;
        }, 0);

        // Calculate equal share per member
        const share = total / group.members.length;

        // Calculate each member's balance
        const balances = group.members.map(member => {
            let paid = 0;

            expenses.forEach(expense => {
                if (expense.paidBy === member) {
                    paid += expense.amount;
                }
            });

            return {
                name: member,
                paid: Math.round(paid * 100) / 100,
                share: Math.round(share * 100) / 100,
                balance: Math.round((paid - share) * 100) / 100
            };
        });

        // Calculate who pays whom
        const payments = calculateSettlements(
            group.members,
            expenses
        );

        res.status(200).json({
            groupName: group.name,
            total: Math.round(total * 100) / 100,
            share: Math.round(share * 100) / 100,
            balances,
            payments
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Group not found"
            });
        }

        console.error("Settlement error:", error);

        res.status(500).json({
            message: "Failed to calculate settlements"
        });
    }
});

module.exports = router;
