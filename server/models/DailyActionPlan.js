
const mongoose = require("mongoose");

const dailyActionPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    plannedActions: {
      type: [String],
      default: [],
    },

    completedActions: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

dailyActionPlanSchema.index(
  { userId: 1, date: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "DailyActionPlan",
  dailyActionPlanSchema
);
