
const CheckIn = require("../models/CheckIn");
const RecommendationHistory = require("../models/RecommendationHistory");

const {
  generateRecommendations,
} = require("../services/recommendationService");

const getRecommendations = async (req, res) => {
  try {
    const latestCheckIn = await CheckIn.findOne({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    if (!latestCheckIn) {
      return res.status(404).json({
        success: false,
        message: "Complete a check-in to receive recommendations",
      });
    }

    // Reuse saved recommendations for this check-in.
    // This preserves Pending, Saved, and Completed statuses.
    let history = await RecommendationHistory.findOne({
      userId: req.user._id,
      checkInId: latestCheckIn._id,
    });

    if (!history) {
      const recommendations = generateRecommendations({
        stressLevel: latestCheckIn.stressLevel,
        energyLevel: latestCheckIn.energyLevel,
        workload: latestCheckIn.workload,
        hoursWorked: latestCheckIn.hoursWorked,
        meetingCount: latestCheckIn.meetingCount,
        breakDuration: latestCheckIn.breakDuration,
        sleepDuration: latestCheckIn.sleepDuration,
        wellbeingState: latestCheckIn.wellbeingState,

        // Burnout screening information
        burnoutRiskLevel: latestCheckIn.burnoutRisk?.riskLevel,
        burnoutRiskScore: latestCheckIn.burnoutRisk?.riskScore,
      });

      history = await RecommendationHistory.create({
        userId: req.user._id,
        checkInId: latestCheckIn._id,
        recommendations: recommendations.map((item) => ({
          ...item,
          status: "Pending",
          completedAt: null,
        })),
        wellbeingScore: latestCheckIn.wellbeingScore,
        wellbeingState: latestCheckIn.wellbeingState,
      });
    }

    return res.json({
      success: true,
      recommendations: history.recommendations,
      basedOn: {
        checkInId: latestCheckIn._id,
        wellbeingScore: history.wellbeingScore,
        wellbeingState: history.wellbeingState,
        createdAt: latestCheckIn.createdAt,
      },
    });
  } catch (error) {
    console.error("Get recommendations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate recommendations",
    });
  }
};

module.exports = {
  getRecommendations,
};
