const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/authMiddleware");
const User = require("../models/User");
const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");

router.use(protect);
router.use(isAdmin);

//Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, "name email role createdAt");
    res.status(200).json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  
  }
});

//Delete a user
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Failed to delete user" });
  }
});

//Get all campaigns
router.get("/campaigns", async (req, res) => {
  try {
    const campaigns = await Campaign.find();
    res.status(200).json(campaigns);
  } catch (err) {
    console.error("Error fetching campaigns:", err);
    res.status(500).json({ message: "Failed to fetch campaigns" });
  }
});

//Approve a campaign
router.patch("/campaigns/:id/approve", async (req, res) => {
  try {
    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    res.status(200).json({ message: "Campaign approved", campaign });
  } catch (err) {
    console.error("Error approving campaign:", err);
    res.status(500).json({ message: "Failed to approve campaign" });
  }
});

//Delete a campaign
router.delete("/campaigns/:id", async (req, res) => {
  try {
    const deleted = await Campaign.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    res.status(200).json({ message: "Campaign deleted" });
  } catch (err) {
    console.error("Error deleting campaign:", err);
    res.status(500).json({ message: "Failed to delete campaign" });
  }
});

//Platform analytics
router.get("/analytics", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCampaigns = await Campaign.countDocuments();
    const totalDonations = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const donationSum = totalDonations[0]?.total || 0;

    res.status(200).json({
      totalUsers,
      totalCampaigns,
      totalDonations: donationSum
    });
  } catch (err) {
    console.error("Error fetching analytics:", err);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

module.exports = router;
