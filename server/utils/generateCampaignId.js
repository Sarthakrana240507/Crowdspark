const Counter = require("../models/Counter");

/**
 * Generates a unique, sequential campaign ID in the form:
 *   CSP-<year>-<4-digit sequence>
 * e.g. CSP-2026-0001, CSP-2026-0002, ...
 *
 * Uses an atomic $inc on a Counter document so two campaigns created
 * at the same instant can never collide on the same ID.
 */
async function generateCampaignId() {
  const year = new Date().getFullYear();
  const key = `campaign_${year}`;

  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const sequence = String(counter.seq).padStart(4, "0");
  return `CSP-${year}-${sequence}`;
}

module.exports = generateCampaignId;
