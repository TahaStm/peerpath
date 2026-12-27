const fs = require("fs");
const path = require("path");
const request = require("supertest");
const { startDB, stopDB, clearDB, createUser, createSlot } = require("../setup");
const app = require("../../app");
const Availability = require("../../models/Availability");
const Booking = require("../../models/Booking");
const Message = require("../../models/Message");
const User = require("../../models/User");

let sina;
let negar;

beforeAll(startDB);
afterAll(stopDB);
beforeEach(async () => {
    await clearDB();
    sina = await createUser("sina");
    negar = await createUser("negar");
});

const createBooking = async (status, startTime, note = "private note") => {
    const slot = await createSlot(sina.id, { startTime, isBooked: true });
    return Booking.create({
        learnerId: negar.id,
        mentorId: sina.id,
        availabilityId: slot._id,
        skillName: "Python",
        note,
        status,
        refNumber: startTime,
    });
};

test("deletes a learner with their messages, files and open bookings", async () => {
    const open = await createBooking("accepted", "10:00");
    const done = await createBooking("completed", "12:00");
    const file = "11111111-1111-1111-1111-111111111111.png";
    fs.writeFileSync(path.join(process.env.UPLOAD_DIR, file), "x");
    await Message.create({ senderId: negar.id, receiverId: sina.id, attachmentUrl: `/uploads/${file}` });
    const ali = await createUser("ali");
    await Message.create({ senderId: ali.id, receiverId: sina.id, text: "keep me" });

    const res = await request(app).delete("/api/users/me").set("Authorization", negar.header);

    expect(res.status).toBe(200);
    expect(await User.findById(negar.id)).toBeNull();
    expect(await Booking.findById(open._id)).toBeNull();
    expect((await Availability.findById(open.availabilityId)).isBooked).toBe(false);
    expect((await Booking.findById(done._id)).note).toBe("");
    expect((await Message.find()).map((message) => message.text)).toEqual(["keep me"]);
    expect(fs.existsSync(path.join(process.env.UPLOAD_DIR, file))).toBe(false);
});

test("deletes a mentor with their free times, and the learner's schedule still works", async () => {
    await createBooking("pending", "10:00");
    await createBooking("completed", "12:00");
    const admin = await createUser("elnaz", { role: "admin" });

    const res = await request(app).delete(`/api/admin/users/${sina.id}`).set("Authorization", admin.header);
    expect(res.status).toBe(200);
    expect(await Availability.countDocuments()).toBe(0);

    const { body } = await request(app).get("/api/bookings/my-schedule").set("Authorization", negar.header);
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ status: "completed", mentor: null, slot: null });
});
