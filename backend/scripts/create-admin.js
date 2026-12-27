// Creates the first admin on a new database. There is no admin signup, and `npm run seed` wipes data and sets demo passwords.
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../src/shared/config/db");
const User = require("../src/modules/authentication/models/User");
const { hashPassword } = require("../src/shared/utils/password");

async function createAdmin({ email, password }) {
  const normalized = String(email || "").toLowerCase().trim();
  if (!/^\S+@\S+\.\S+$/.test(normalized)) throw new Error("Set ADMIN_EMAIL to an email address.");
  if (String(password || "").length < 12) throw new Error("Set ADMIN_PASSWORD to at least 12 characters.");
  // Never upgrade an existing account: a mistyped email must not turn a student or company into an admin.
  if (await User.exists({ email: normalized })) throw new Error("An account with this email already exists.");
  return User.create({ email: normalized, passwordHash: await hashPassword(password), role: "admin" });
}

module.exports = { createAdmin };

if (require.main === module) {
  connectDB()
    .then(() => createAdmin({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }))
    .then((user) => console.log(`Admin created: ${user.email}`))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}
