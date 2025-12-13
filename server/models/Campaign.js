const mongoose = require("mongoose");

const CampaignSchema = new mongoose.Schema(
  {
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

    isApproved: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

CampaignSchema.post("save", function (error, doc, next) {
  if (error.name === "ValidationError") {
    console.error("❌ Campaign validation failed:", error.message);
  }
  next(error);
});

module.exports = mongoose.model("Campaign", CampaignSchema);
