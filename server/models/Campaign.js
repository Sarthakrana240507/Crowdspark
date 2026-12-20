const mongoose = require("mongoose");

const CampaignSchema = new mongoose.Schema(
  {
    campaignId: {
      type: String,
      unique: true,
      immutable: true, // cannot be edited once set
    },
    title: {
      type: String,
      required: [true, "Campaign title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Campaign description is required"],
      trim: true,
    },
    goalAmount: {
      type: Number,
      required: [true, "Goal amount is required"],
      min: [1, "Goal amount must be at least 1"],
    },
    raisedAmount: {
      type: Number,
      default: 0,
      min: [0, "Raised amount cannot be negative"],
    },
    imageURL: {
      type: String,
      required: [true, "Image URL is required"],
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },
    category: {
      type: String,
      required: [true, "Campaign category is required"],
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Campaign creator (createdBy) is required"],
    },

    // Admin publish/moderation workflow (controls whether campaign is public)
    isApproved: {
      type: Boolean,
      default: false,
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // Trust / verification system (independent of publish approval)
    verificationStatus: {
      type: String,
      enum: ["verified", "under_verification", "not_verified"],
      default: "not_verified",
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Computed lifecycle/display status
    status: {
      type: String,
      enum: ["pending", "active", "completed", "expired", "rejected"],
      default: "pending",
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Work out the campaign's lifecycle status from its current data.
CampaignSchema.methods.computeStatus = function () {
  if (this.approvalStatus === "rejected") return "rejected";
  if (this.raisedAmount >= this.goalAmount) return "completed";
  if (this.deadline && new Date(this.deadline) < new Date()) return "expired";
  if (!this.isApproved) return "pending";
  return "active";
};

// Keep status/isCompleted/completedAt in sync on every save.
CampaignSchema.pre("save", function (next) {
  const nextStatus = this.computeStatus();
  const wasCompleted = this.isCompleted;

  this.status = nextStatus;
  this.isCompleted = nextStatus === "completed";

  if (this.isCompleted && !wasCompleted) {
    this.completedAt = new Date();
  }
  if (!this.isCompleted) {
    this.completedAt = null;
  }

  next();
});

CampaignSchema.post("save", function (error, doc, next) {
  if (error.name === "ValidationError") {
    console.error("❌ Campaign validation failed:", error.message);
  }
  next(error);
});

module.exports = mongoose.model("Campaign", CampaignSchema);
