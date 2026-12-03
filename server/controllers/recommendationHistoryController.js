
const mongoose = require("mongoose");
const RecommendationHistory = require("../models/RecommendationHistory");

const getRecommendationHistory = async (req, res) => {
  try {
    const history = await RecommendationHistory.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .populate("checkInId", "createdAt");

    return res.json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get recommendation history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch recommendation history",
    });
  }
};

const updateRecommendationStatus = async (req, res) => {
  try {
    const { historyId, recommendationId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Pending", "Saved", "Completed"];

    if (
      !mongoose.isValidObjectId(historyId) ||
      !mongoose.isValidObjectId(recommendationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid recommendation ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Pending, Saved, or Completed",
      });
    }

    const history = await RecommendationHistory.findOne({
      _id: historyId,
      userId: req.user._id,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "Recommendation history not found",
      });
    }

    const recommendation = history.recommendations.id(recommendationId);

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: "Recommendation not found",
      });
    }

    recommendation.status = status;
    recommendation.completedAt =
      status === "Completed" ? new Date() : null;

    await history.save();

    return res.json({
      success: true,
      message: "Recommendation status updated successfully",
      recommendation,
    });
  } catch (error) {
    console.error("Update recommendation status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update recommendation status",
    });
  }
};

module.exports = {
  getRecommendationHistory,
  updateRecommendationStatus,
};
