const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  mobile: { type: String, required: true, unique: true },
  pin: { type: String, required: true },
  name: { type: String, default: "" }
});

module.exports = mongoose.model("User", userSchema);