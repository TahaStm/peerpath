const express = require("express");
const User = require("../models/User");
const auth = require("../middlewares/auth");
const deleteAccount = require("../utils/deleteAccount");

const router = express.Router();

// GET /api/users/me
router.get("/me", auth, async (req, res) => {
    return res.json(req.user);
});

// PUT /api/users/me
router.put("/me", auth, async (req, res) => {
    try {
        const allowedFields = ["fullName", "majorRole", "bio", "avatar", "mySkills", "neededSkills"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.json(updatedUser);
    } catch (error) {
        return res.status(400).json({ message: error.message || "Could not update profile." });
    }
});

// DELETE /api/users/me
router.delete("/me", auth, async (req, res) => {
    try {
        await deleteAccount(req.user._id);
        return res.json({ message: "Account deleted successfully." });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Could not delete account." });
    }
});

module.exports = router;
