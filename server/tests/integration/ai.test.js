const request = require("supertest");
const app = require("../../app");
const { startDB, stopDB, clearDB, createUser } = require("../setup");

const realFetch = global.fetch;
const ask = { messages: [{ role: "user", content: "Who can teach me Python?" }] };

beforeAll(startDB);
afterAll(async () => {
  global.fetch = realFetch;
  await stopDB();
});
beforeEach(clearDB);

describe("AI assistant API", () => {
  test("requires login", async () => {
    const res = await request(app).post("/api/ai/chat").send(ask);
    expect(res.status).toBe(401);
  });

  test("returns the reply and the mentioned mentors", async () => {
    await createUser("sina", {
      fullName: "Sina Karimi",
      isVerified: true,
      mySkills: [{ name: "Python", level: 18 }],
    });
    const student = await createUser("student1");
    global.fetch = async () => ({
      ok: true,
      json: async () => ({ message: { content: "Sina Karimi teaches Python." } }),
    });

    const res = await request(app).post("/api/ai/chat").set("Authorization", student.header).send(ask);
    expect(res.status).toBe(200);
    expect(res.body.mentors).toHaveLength(1);
    expect(res.body.mentors[0].name).toBe("Sina Karimi");
  });

  test("returns 503 when Ollama is down", async () => {
    const student = await createUser("student1");
    global.fetch = async () => {
      throw new Error("ECONNREFUSED");
    };

    const res = await request(app).post("/api/ai/chat").set("Authorization", student.header).send(ask);
    expect(res.status).toBe(503);
  });
});
