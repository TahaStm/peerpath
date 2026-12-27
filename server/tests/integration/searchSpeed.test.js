const request = require("supertest");
const app = require("../../app");
const User = require("../../models/User");
const { startDB, stopDB, clearDB } = require("../setup");

beforeAll(startDB);
afterAll(stopDB);

test("finds a mentor between 2000 students in under 1 second", async () => {
    await clearDB();
    await User.insertMany(
        Array.from({ length: 2000 }, (_, i) => ({
            username: `student${i}`,
            fullName: `Student ${i}`,
            email: `student${i}@test.edu`,
            passwordHash: "not-a-real-hash",
            mySkills: [{ name: i === 1234 ? "Quantum Physics" : "Calculus II", level: 15 }],
        }))
    );

    const start = Date.now();
    const res = await request(app).get("/api/mentors?q=quantum");

    expect(Date.now() - start).toBeLessThan(1000);
    expect(res.body.map((mentor) => mentor.username)).toEqual(["student1234"]);
});
