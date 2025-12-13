const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");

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

    const campaign = new Campaign({
      title,
      description,
      goalAmount,
      imageURL,
      deadline,
      category: category || "General",
      createdBy,
      isApproved: false,
      status: "pending",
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
    const campaigns = await Campaign.find({ isApproved: true }).sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    console.error("❌ Error fetching campaigns:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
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

    campaign.raisedAmount = (campaign.raisedAmount || 0) + Number(amount);
    await campaign.save();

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
      });
    }

    res.status(200).json({
      message: "Donation successful",
      raisedAmount: campaign.raisedAmount,
      donation,
    });
  } catch (err) {
    console.error("❌ Donation Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getCampaignsByUser = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ createdBy: req.params.userId });
    res.json(campaigns);
  } catch (err) {
    console.error("❌ Error fetching user campaigns:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getDonationsByUser = async (req, res) => {
  try {
    const donations = await Donation.find({ userId: req.params.userId })
      .populate("campaignId", "title");

    const formatted = donations.map((d) => ({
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
    campaign.status = "approved";
    await campaign.save();

    res.json({ message: "✅ Campaign approved", campaign });
  } catch (err) {
    console.error("❌ Error approving campaign:", err);
    res.status(500).json({ error: err.message });
  }
};
