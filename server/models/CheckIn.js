const mongoose = require("mongoose");

const checkInSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    stressLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    energyLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    workload: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    mood: {
      type: String,
      required: true,
      enum: [
        "Very Low",
        "Low",
        "Neutral",
        "Good",
        "Excellent",
      ],
    },

    hoursWorked: {
      type: Number,
      required: true,
      min: 0,
      max: 16,
    },

    meetingCount: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },

    breakDuration: {
      type: Number,
      required: true,
      min: 0,
      max: 180,
    },

    sleepDuration: {
      type: Number,
      min: 0,
      max: 12,
    },

    personalNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    burnoutRisk: {
      riskScore: {
        type: Number,
        min: 0,
        max: 100,
      },
      riskLevel: {
        type: String,
        enum: ["Low", "Moderate", "High"],
      },
      contributingFactors: {
        type: [String],
        default: [],
      },
      recommendation: {
        type: String,
      },
      modelType: {
        type: String,
      },
      reviewStatus: {
        type: String,
        enum: ["New", "Reviewed"],
        default: "New",
      },
      reviewedAt: {
        type: Date,
        default: null,
      },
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
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CheckIn", checkInSchema);