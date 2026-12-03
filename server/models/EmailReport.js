const mongoose = require("mongoose");

const emailReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recipient: {
      type: String,
      required: true,
    },

    reportPeriod: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Sent", "Failed"],
      default: "Sent",
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EmailReport", emailReportSchema);