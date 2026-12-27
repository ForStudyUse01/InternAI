const request = require("supertest");
const app = require("../../src/app");
const User = require("../../src/modules/authentication/models/User");
const { createAdmin } = require("../../scripts/create-admin");

const password = "a-long-test-password";

test("creates a super admin who can sign in", async () => {
  await createAdmin({ email: " Boss@Example.com ", password });

  const res = await request(app).post("/api/auth/admin/login").send({ email: "boss@example.com", password });

  expect(res.status).toBe(200);
  expect((await User.findOne({ email: "boss@example.com" })).adminRole).toBe("super_admin");
});

test("never turns an existing account into an admin", async () => {
  await User.create({ email: "student@example.com", passwordHash: "x", role: "intern" });

  await expect(createAdmin({ email: "student@example.com", password })).rejects.toThrow("already exists");
  expect((await User.findOne({ email: "student@example.com" })).role).toBe("intern");
});

test("rejects a short password", async () => {
  await expect(createAdmin({ email: "boss@example.com", password: "short" })).rejects.toThrow("12 characters");
  expect(await User.countDocuments()).toBe(0);
});
