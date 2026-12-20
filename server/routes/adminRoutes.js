const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/authMiddleware");
const User = require("../models/User");
const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");
const { getAllContactQueries } = require("../controllers/contactController");

router.use(protect);
router.use(isAdmin);

//Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, "name email role failedAttempts lockUntil createdAt");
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

// Unlock a user's account manually (clears failed attempts + lock)
router.patch("/users/:id/unlock", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { failedAttempts: 0, lockUntil: null },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "Account unlocked", user });
  } catch (err) {
    console.error("Error unlocking user:", err);
    res.status(500).json({ message: "Failed to unlock user" });
  }
});

//Get all campaigns — supports optional filtering/searching:
//  ?verificationStatus=verified|under_verification|not_verified
//  ?search=<campaignId or title text>
router.get("/campaigns", async (req, res) => {
  try {
    const { verificationStatus, search } = req.query;
    const query = {};
    const andConditions = [];

    if (verificationStatus) {
      if (verificationStatus === "not_verified") {
        andConditions.push({
          $or: [
            { verificationStatus: "not_verified" },
            { verificationStatus: { $exists: false } },
          ],
        });
      } else {
        andConditions.push({ verificationStatus });
      }
    }

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      andConditions.push({
        $or: [{ campaignId: regex }, { title: regex }],
      });
    }

    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    await Campaign.updateMany(
      { status: "active", deadline: { $lt: new Date() } },
      { $set: { status: "expired" } }
    );

    const campaigns = await Campaign.find(query).sort({ createdAt: -1 });
    res.status(200).json(campaigns);
  } catch (err) {
    console.error("Error fetching campaigns:", err);
    res.status(500).json({ message: "Failed to fetch campaigns" });
  }
});

//Approve a campaign (publish it)
router.patch("/campaigns/:id/approve", async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    campaign.isApproved = true;
    campaign.approvalStatus = "approved";
    await campaign.save();
    res.status(200).json({ message: "Campaign approved", campaign });
  } catch (err) {
    console.error("Error approving campaign:", err);
    res.status(500).json({ message: "Failed to approve campaign" });
  }
});

//Reject a campaign (publish rejection, not verification rejection)
router.patch("/campaigns/:id/reject", async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    campaign.isApproved = false;
    campaign.approvalStatus = "rejected";
    await campaign.save();
    res.status(200).json({ message: "Campaign rejected", campaign });
  } catch (err) {
    console.error("Error rejecting campaign:", err);
    res.status(500).json({ message: "Failed to reject campaign" });
  }
});

//Verify a campaign after checking identity proof / documents / purpose etc.
router.patch("/campaigns/:id/verify", async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    campaign.verificationStatus = "verified";
    campaign.verifiedAt = new Date();
    campaign.verifiedBy = req.user._id;
    await campaign.save();

    res.status(200).json({ message: "✅ Campaign verified", campaign });
  } catch (err) {
    console.error("Error verifying campaign:", err);
    res.status(500).json({ message: "Failed to verify campaign" });
  }
});

//Set verification status directly to any of the three states
//body: { verificationStatus: "verified" | "under_verification" | "not_verified" }
router.patch("/campaigns/:id/verification-status", async (req, res) => {
  try {
    const { verificationStatus } = req.body;
    const allowed = ["verified", "under_verification", "not_verified"];

    if (!allowed.includes(verificationStatus)) {
      return res.status(400).json({ message: "Invalid verification status" });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    campaign.verificationStatus = verificationStatus;
    if (verificationStatus === "verified") {
      campaign.verifiedAt = new Date();
      campaign.verifiedBy = req.user._id;
    } else {
      campaign.verifiedAt = null;
      campaign.verifiedBy = null;
    }
    await campaign.save({ validateModifiedOnly: true });

    res.status(200).json({ message: "Verification status updated", campaign });
  } catch (err) {
    console.error("Error updating verification status:", err);
    res.status(500).json({ message: err.message });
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

//View all contact queries
router.get("/contact", getAllContactQueries);

//Platform analytics
router.get("/analytics", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCampaigns = await Campaign.countDocuments();
    const totalDonations = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const donationSum = totalDonations[0]?.total || 0;
    const verifiedCampaigns = await Campaign.countDocuments({ verificationStatus: "verified" });
    const completedCampaigns = await Campaign.countDocuments({ isCompleted: true });

    res.status(200).json({
      totalUsers,
      totalCampaigns,
      totalDonations: donationSum,
      verifiedCampaigns,
      completedCampaigns,
    });
  } catch (err) {
    console.error("Error fetching analytics:", err);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

module.exports = router;
