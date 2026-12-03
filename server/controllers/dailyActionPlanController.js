
const CheckIn = require("../models/CheckIn");
const RecommendationHistory = require("../models/RecommendationHistory");
const DailyActionPlan = require("../models/DailyActionPlan");

const {
  generateDailyActionPlan,
} = require("../services/dailyActionPlanService");

const getDailyActionPlan = async (req, res) => {
  try {
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

    const latestCheckIn = await CheckIn.findOne({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    if (!latestCheckIn) {
      return res.json({
        success: true,
        plan: generateDailyActionPlan(null),
      });
    }

    const history = await RecommendationHistory.findOne({
      userId: req.user._id,
      checkInId: latestCheckIn._id,
    });

    const recommendations = history
      ? history.recommendations
      : [];

    const generatedPlan = generateDailyActionPlan(
      latestCheckIn,
      recommendations
    );

    let savedPlan = await DailyActionPlan.findOne({
      userId: req.user._id,
      date: today,
    });

    if (!savedPlan) {
      savedPlan = await DailyActionPlan.create({
        userId: req.user._id,
        date: today,
        plannedActions: generatedPlan.actions.map(
          (action) => action.title
        ),
        completedActions: [],
      });
    }
    else if (savedPlan.plannedActions.length === 0) {
      savedPlan.plannedActions = generatedPlan.actions.map(
        (action) => action.title
      );

      await savedPlan.save();
    }

    const completedActions = savedPlan.completedActions.filter(
      (title) => savedPlan.plannedActions.includes(title)
    );

    return res.json({
      success: true,
      plan: {
        ...generatedPlan,
        actions: generatedPlan.actions.filter((action) =>
          savedPlan.plannedActions.includes(action.title)
        ),
        completedActions,
        basedOn: {
          wellbeingScore: latestCheckIn.wellbeingScore,
          wellbeingState: latestCheckIn.wellbeingState,
          checkInDate: latestCheckIn.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Daily action plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate your daily action plan",
    });
  }
};

const updateDailyActionCompletion = async (req, res) => {
  try {
    const { title, completed } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof completed !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid action title and completion status are required",
      });
    }

    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

    const latestCheckIn = await CheckIn.findOne({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    if (!latestCheckIn) {
      return res.status(404).json({
        success: false,
        message: "Complete a wellbeing check-in first",
      });
    }

    const history = await RecommendationHistory.findOne({
      userId: req.user._id,
      checkInId: latestCheckIn._id,
    });

    const generatedPlan = generateDailyActionPlan(
      latestCheckIn,
      history ? history.recommendations : []
    );

    let savedPlan = await DailyActionPlan.findOne({
      userId: req.user._id,
      date: today,
    });

    if (!savedPlan) {
      savedPlan = await DailyActionPlan.create({
        userId: req.user._id,
        date: today,
        plannedActions: generatedPlan.actions.map(
          (action) => action.title
        ),
        completedActions: [],
      });
    }
    else if (savedPlan.plannedActions.length === 0) {
      savedPlan.plannedActions = generatedPlan.actions.map(
        (action) => action.title
      );

      await savedPlan.save();
    }

    if (!savedPlan.plannedActions.includes(title)) {
      return res.status(400).json({
        success: false,
        message: "Action not found in today's action plan",
      });
    }

    if (completed) {
      if (!savedPlan.completedActions.includes(title)) {
        savedPlan.completedActions.push(title);
      }
    } else {
      savedPlan.completedActions =
        savedPlan.completedActions.filter(
          (item) => item !== title
        );
    }

    await savedPlan.save();

    return res.json({
      success: true,
      completedActions: savedPlan.completedActions,
      message: completed
        ? "Action marked as completed"
        : "Action reopened",
    });
  } catch (error) {
    console.error(
      "Update daily action completion error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to update action completion",
    });
  }
};


const getDailyActionAnalytics = async (req, res) => {
  try {
    const today = new Date();

    const dates = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      dates.push(
        date.toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        })
      );
    }

    const plans = await DailyActionPlan.find({
      userId: req.user._id,
      date: { $in: dates },
    });

    const dailyStats = dates.map((date) => {
      const plan = plans.find((item) => item.date === date);

      const planned = plan ? plan.plannedActions.length : 0;
      const completed = plan ? plan.completedActions.length : 0;
      const pending = Math.max(planned - completed, 0);

      const percentage =
        planned > 0
          ? Math.round((completed / planned) * 100)
          : 0;

      return {
        date,
        planned,
        completed,
        pending,
        percentage,
      };
    });

    const totalPlanned = dailyStats.reduce(
      (sum, day) => sum + day.planned,
      0
    );

    const totalCompleted = dailyStats.reduce(
      (sum, day) => sum + day.completed,
      0
    );

    const totalPending = Math.max(
      totalPlanned - totalCompleted,
      0
    );

    const completionPercentage =
      totalPlanned > 0
        ? Math.round((totalCompleted / totalPlanned) * 100)
        : 0;

    const activeDays = dailyStats.filter(
      (day) => day.planned > 0
    );

    const bestDay =
      activeDays.length > 0
        ? activeDays.reduce((best, day) =>
            day.percentage > best.percentage ? day : best
          )
        : null;

    return res.json({
      success: true,
      analytics: {
        totalPlanned,
        totalCompleted,
        totalPending,
        completionPercentage,
        bestDay,
        dailyStats,
      },
    });
  } catch (error) {
    console.error(
      "Daily action analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch daily action analytics",
    });
  }
};


module.exports = {
  getDailyActionPlan,
  updateDailyActionCompletion,
  getDailyActionAnalytics,
};
