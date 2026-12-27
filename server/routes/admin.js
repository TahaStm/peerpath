const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Booking = require("../models/Booking");
const Transaction = require("../models/Transaction");
const Message = require("../models/Message");
const auth = require("../middlewares/auth");
const adminOnly = require("../middlewares/admin");
const deleteAccount = require("../utils/deleteAccount");

const router = express.Router();

router.use(auth, adminOnly);

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
    try {
        const [
            totalUsers,
            verifiedUsers,
            pendingApproval,
            totalMentors,
            completedClasses,
            dangerChatsCount,
            txAgg,
        ] = await Promise.all([
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "student", isVerified: true }),
            User.countDocuments({ role: "student", isAdminApproved: false }),
            User.countDocuments({ role: "student", "mySkills.0": { $exists: true } }),
            Booking.countDocuments({ status: "completed" }),
            Message.countDocuments({ isFlagged: true }),
            Transaction.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
        ]);

        const movedCredits = txAgg[0]?.total || 0;

        return res.json({
            totalUsers,
            verifiedUsers,
            pendingApproval,
            totalMentors,
            completedClasses,
            movedCredits,
            dangerChatsCount,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to fetch stats." });
    }
});

// GET /api/admin/danger-chats
router.get("/danger-chats", async (req, res) => {
    try {
        const flagged = await Message.find({ isFlagged: true })
            .populate("senderId", "fullName username email")
            .populate("receiverId", "fullName username email")
            .sort({ createdAt: -1 })
            .limit(100);

        return res.json(flagged);
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to fetch danger chats." });
    }
});

// GET /api/admin/users?pending=true
router.get("/users", async (req, res) => {
    try {
        const filter = { role: "student" };
        if (req.query.pending === "true") {
            filter.isAdminApproved = false;
        }

        const users = await User.find(filter).sort({ createdAt: -1 });
        return res.json(users);
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to fetch users." });
    }
});

// PATCH /api/admin/users/:id/approve
router.patch("/users/:id/approve", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid user ID." });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { isAdminApproved: true },
            { returnDocument: "after" }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.json({ message: "User approved successfully.", user });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Approval failed." });
    }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid user ID." });
        }

        const deleted = await deleteAccount(id);
        if (!deleted) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.json({ message: "User removed successfully." });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Delete failed." });
    }
});

module.exports = router;
