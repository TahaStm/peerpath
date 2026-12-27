const fs = require("fs/promises");
const path = require("path");
const mongoose = require("mongoose");
const Availability = require("../models/Availability");
const Booking = require("../models/Booking");
const Message = require("../models/Message");
const User = require("../models/User");
const { UPLOAD_DIR } = require("../middlewares/upload");

// Deletes a user and their data. Returns the deleted user, or null if there was none.
module.exports = async function deleteAccount(userId) {
    const { user, files } = await mongoose.connection.transaction(async (session) => {
        const user = await User.findByIdAndDelete(userId, { session });
        if (!user) return { user: null, files: [] };

        // Classes this user wanted to take become free for other learners
        const open = { status: { $in: ["pending", "accepted"] } };
        const asLearner = await Booking.find({ learnerId: userId, ...open }).session(session);
        await Availability.updateMany(
            { _id: { $in: asLearner.map((booking) => booking.availabilityId) } },
            { isBooked: false },
            { session }
        );
        await Booking.deleteMany({ $or: [{ learnerId: userId }, { mentorId: userId }], ...open }, { session });
        await Availability.deleteMany({ mentorId: userId }, { session });

        // Finished bookings stay as a receipt for the other person, but without the note
        await Booking.updateMany({ learnerId: userId }, { note: "" }, { session });

        const sent = await Message.find({ senderId: userId, attachmentUrl: { $ne: "" } }).session(session);
        await Message.deleteMany({ $or: [{ senderId: userId }, { receiverId: userId }] }, { session });
        return { user, files: sent.map((message) => path.basename(message.attachmentUrl)) };
    });

    await Promise.all(files.map((file) => fs.rm(path.join(UPLOAD_DIR, file), { force: true })));
    return user;
};
