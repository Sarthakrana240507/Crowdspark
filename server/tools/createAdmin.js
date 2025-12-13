const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

mongoose.connect("mongodb://localhost:27017/crowdspark");

(async () => {
  const hashedPassword = await bcrypt.hash("admin1234", 10);
  const existing = await User.findOne({ email: "admin@gmail.com" });

  if (existing) {
    console.log("User already exists.");
    process.exit();
  }

  await User.create({
    name: "Admin User",
    email: "admin@gmail.com",
    password: hashedPassword,
    role: "admin",
  });

  console.log("✅ Admin created successfully");
  process.exit();
})();
