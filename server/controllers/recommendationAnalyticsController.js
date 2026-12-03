
const RecommendationHistory = require("../models/RecommendationHistory");

const getRecommendationAnalytics = async (req, res) => {
  try {
    const histories = await RecommendationHistory.find({
      userId: req.user._id,
    }).select("recommendations");

    const now = new Date();

    // Use the current time as the end of the reporting period.
    const currentPeriodStart = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    );

    const previousPeriodStart = new Date(
      now.getTime() - 14 * 24 * 60 * 60 * 1000
    );

    let completedLast7Days = 0;
    let completedPrevious7Days = 0;
    let savedCount = 0;
    let pendingCount = 0;
    let totalCount = 0;
    let completedTotal = 0;

    for (const history of histories) {
      for (const recommendation of history.recommendations) {
        totalCount++;

        if (recommendation.status === "Completed") {
          completedTotal++;

          if (recommendation.completedAt) {
            const completedAt = new Date(recommendation.completedAt);

            if (
              completedAt >= currentPeriodStart &&
              completedAt <= now
            ) {
              completedLast7Days++;
            } else if (
              completedAt >= previousPeriodStart &&
              completedAt < currentPeriodStart
            ) {
              completedPrevious7Days++;
            }
          }
        } else if (recommendation.status === "Saved") {
          savedCount++;
        } else {
          pendingCount++;
        }
      }
    }

    let completionChangePercent = null;

    if (completedPrevious7Days > 0) {
      completionChangePercent = Math.round(
        ((completedLast7Days - completedPrevious7Days) /
          completedPrevious7Days) *
          100
      );
    } else if (completedLast7Days > 0) {
      completionChangePercent = 100;
    }

    return res.json({
      success: true,
      analytics: {
        totalRecommendations: totalCount,
        completedTotal,
        savedCount,
        pendingCount,
        completedLast7Days,
        completedPrevious7Days,
        completionChangePercent,
        currentPeriodStart,
        previousPeriodStart,
        periodEnd: now,
      },
    });
  } catch (error) {
    console.error("Recommendation analytics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate recommendation analytics",
    });
  }
};

module.exports = {
  getRecommendationAnalytics,
};
