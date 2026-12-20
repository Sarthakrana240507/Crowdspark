const mongoose = require("mongoose");

// Generic atomic counter, keyed by name (e.g. "campaign_2026").
// Used to hand out sequential, unique numbers safely even if two
// requests come in at the exact same time.
const CounterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("Counter", CounterSchema);
