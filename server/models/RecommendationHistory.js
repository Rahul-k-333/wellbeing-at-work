const mongoose = require("mongoose");

const recommendationItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Saved", "Completed"],
      default: "Pending",
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const recommendationHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    checkInId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CheckIn",
      required: true,
    },
    recommendations: {
      type: [recommendationItemSchema],
      default: [],
    },
    wellbeingScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    wellbeingState: {
      type: String,
      enum: [
        "Balanced",
        "Needs a Break",
        "High Workload",
        "Recovery Needed",
      ],
    },
  },
  { timestamps: true }
);

recommendationHistorySchema.index(
  { userId: 1, checkInId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "RecommendationHistory",
  recommendationHistorySchema
);