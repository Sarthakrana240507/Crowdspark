const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");
const generateCampaignId = require("../utils/generateCampaignId");

// Maps the "sort" query param (from the Explore page dropdown) to a
// Mongoose-friendly sort spec. Kept as a lookup table so adding a new
// sort option later is a one-line change.
const SORT_OPTIONS = {
  amount_asc: { goalAmount: 1, createdAt: -1 },
  amount_desc: { goalAmount: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  target_high: { goalAmount: -1, createdAt: -1 },
  target_low: { goalAmount: 1, createdAt: -1 },
  most_funded: { fundedPercent: -1, createdAt: -1 },
  least_funded: { fundedPercent: 1, createdAt: -1 },
};

exports.createCampaign = async (req, res) => {
  try {
    const {
      title,
      description,
      goalAmount,
      imageURL,
      deadline,
      category,
    } = req.body;

    if (!title || !description || !goalAmount || !imageURL || !deadline) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const createdBy = req.user?._id || req.user.id;
    const campaignId = await generateCampaignId();

    const campaign = new Campaign({
      campaignId,
      title,
      description,
      goalAmount,
      imageURL,
      deadline,
      category: category || "General",
      createdBy,
      isApproved: false,
      approvalStatus: "pending",
      verificationStatus: "not_verified",
    });

    await campaign.save();
    res.status(201).json(campaign);
  } catch (err) {
    console.error("❌ Error creating campaign:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getCampaigns = async (req, res) => {
  try {
    const { sort } = req.query;
    const sortSpec = SORT_OPTIONS[sort] || { createdAt: -1 };

    // Flip any campaign whose deadline has passed from "active" to
    // "expired" before we read the list, so the status shown is always
    // current without needing a background job.
    await Campaign.updateMany(
      { status: "active", deadline: { $lt: new Date() } },
      { $set: { status: "expired" } }
    );

    // "most_funded"/"least_funded" sort by percentage funded, which isn't
    // a stored field, so it's computed on the fly with an aggregation.
    const campaigns = await Campaign.aggregate([
      { $match: { isApproved: true } },
      {
        $addFields: {
          fundedPercent: {
            $cond: [
              { $gt: ["$goalAmount", 0] },
              { $divide: ["$raisedAmount", "$goalAmount"] },
              0,
            ],
          },
        },
      },
      { $sort: sortSpec },
    ]);

    res.json(campaigns);
  } catch (err) {
    console.error("❌ Error fetching campaigns:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getCampaignById = async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });

    // Keep status fresh in case the deadline passed since it was last saved.
    if (campaign.status === "active" && campaign.deadline < new Date()) {
      campaign.status = "expired";
      await campaign.save();
    }

    res.json(campaign);
  } catch (err) {
    console.error("❌ Error fetching campaign by ID:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.donateToCampaign = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User ID missing" });
    }

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ error: "Invalid donation amount" });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    if (!campaign.isApproved) {
      return res.status(403).json({ error: "Campaign not approved for donations" });
    }

    if (campaign.status === "completed" || campaign.raisedAmount >= campaign.goalAmount) {
      return res.status(403).json({
        error: "🎉 This campaign has already reached its target and is no longer accepting donations.",
      });
    }

    if (campaign.status === "expired") {
      return res.status(403).json({ error: "This campaign has expired and is no longer accepting donations." });
    }

    campaign.raisedAmount = (campaign.raisedAmount || 0) + Number(amount);
    await campaign.save({ validateModifiedOnly: true }); // pre-save hook recalculates status/isCompleted/completedAt

    const donation = new Donation({
      userId,
      campaignId: campaign._id,
      amount,
      date: new Date(),
    });

    await donation.save();

    if (req.io) {
      req.io.emit("donation", {
        campaignId: campaign._id,
        newAmount: campaign.raisedAmount,
        status: campaign.status,
        isCompleted: campaign.isCompleted,
      });
    }

    res.status(200).json({
      message: "Donation successful",
      raisedAmount: campaign.raisedAmount,
      status: campaign.status,
      isCompleted: campaign.isCompleted,
      donation,
    });
  } catch (err) {
    console.error("❌ Donation Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getCampaignsByUser = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ createdBy: req.params.userId }).sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    console.error("❌ Error fetching user campaigns:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getDonationsByUser = async (req, res) => {
  try {
    const donations = await Donation.find({ userId: req.params.userId })
      .populate("campaignId", "title campaignId")
      .sort({ date: -1 });

    const formatted = donations.map((d) => ({
      _id: d._id,
      campaignId: d.campaignId?._id || null,
      campaignPublicId: d.campaignId?.campaignId || null,
      campaignTitle: d.campaignId?.title || "Unknown",
      amount: d.amount,
      date: d.date,
    }));

    res.json(formatted);
  } catch (err) {
    console.error("❌ Error fetching donations:", err);
    res.status(500).json({ error: err.message });
  }
};

// Legacy/admin helpers kept for backward compatibility with the
// controller-based admin route (the primary admin panel now goes
// through routes/adminRoutes.js instead).
exports.getAllCampaignsForAdmin = async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    console.error("❌ Admin fetch campaigns error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.approveCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    campaign.isApproved = true;
    campaign.approvalStatus = "approved";
    await campaign.save();

    res.json({ message: "✅ Campaign approved", campaign });
  } catch (err) {
    console.error("❌ Error approving campaign:", err);
    res.status(500).json({ error: err.message });
  }
};
