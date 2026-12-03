
const CheckIn = require("../models/CheckIn");
const Task = require("../models/Task");
const RecommendationHistory = require("../models/RecommendationHistory");

const downloadWellbeingReport = async (req, res) => {
  try {
    const userId = req.user._id;
    const userName = req.user.name || "User";

    // Fetch the user's records
    const [checkIns, tasks, histories] = await Promise.all([
      CheckIn.find({ userId }).sort({ createdAt: -1 }),
      Task.find({ userId }),
      RecommendationHistory.find({ userId }),
    ]);

    // Calculate task statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.completed
    ).length;
    const pendingTasks = totalTasks - completedTasks;

    // Calculate task completion percentage
    const taskCompletionPercentage =
      totalTasks > 0
        ? Number(((completedTasks / totalTasks) * 100).toFixed(2))
        : 0;

    // Calculate wellbeing statistics
      const totalCheckIns = checkIns.length;

      const getAverage = (field) => {
        if (totalCheckIns === 0) return 0;

        const total = checkIns.reduce(
          (sum, checkIn) => sum + (Number(checkIn[field]) || 0),
          0
        );

        return Number((total / totalCheckIns).toFixed(2));
      };

      const averageWellbeingScore = getAverage("wellbeingScore");

      // Classify overall wellbeing performance
      let wellbeingClassification = "No Data";

      if (totalCheckIns > 0) {
        if (averageWellbeingScore >= 80) {
          wellbeingClassification = "Excellent";
        } else if (averageWellbeingScore >= 60) {
          wellbeingClassification = "Good";
        } else if (averageWellbeingScore >= 40) {
          wellbeingClassification = "Needs Improvement";
        } else {
          wellbeingClassification = "Critical";
        }
      }

      // Generate personalized wellbeing advice
      let personalizedAdvice = "Complete a check-in to receive personalized advice.";

      if (totalCheckIns > 0) {
        if (averageWellbeingScore >= 80) {
          personalizedAdvice =
            "Excellent work! Maintain your healthy work-life balance and continue your positive habits.";
        } else if (averageWellbeingScore >= 60) {
          personalizedAdvice =
            "Your wellbeing is good. Continue taking regular breaks and maintaining a balanced workload.";
        } else if (averageWellbeingScore >= 40) {
          personalizedAdvice =
            "Consider reducing workload pressure, taking more breaks, and improving your daily recovery routine.";
        } else {
          personalizedAdvice =
            "Your wellbeing needs attention. Prioritize rest, reduce work pressure where possible, and consider seeking appropriate support.";
        }
      }
      const averageStressLevel = getAverage("stressLevel");
      const averageEnergyLevel = getAverage("energyLevel");
      const averageWorkload = getAverage("workload");

      const latestCheckIn = checkIns[0];

      // Calculate weekly wellbeing trends
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const weeklyCheckIns = checkIns.filter(
        (checkIn) => new Date(checkIn.createdAt) >= sevenDaysAgo
      );

      const weeklyAverage = (field) => {
        if (weeklyCheckIns.length === 0) return 0;

        const total = weeklyCheckIns.reduce(
          (sum, checkIn) => sum + (Number(checkIn[field]) || 0),
          0
        );

        return Number((total / weeklyCheckIns.length).toFixed(2));
      };

      const weeklyAverageScore = weeklyAverage("wellbeingScore");
      const weeklyAverageStress = weeklyAverage("stressLevel");
      const weeklyAverageEnergy = weeklyAverage("energyLevel");

      // Compare current week with previous week
      const fourteenDaysAgo = new Date();
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

      const previousWeekCheckIns = checkIns.filter((checkIn) => {
        const date = new Date(checkIn.createdAt);
        return date >= fourteenDaysAgo && date < sevenDaysAgo;
      });

      const previousWeekAverageScore =
        previousWeekCheckIns.length > 0
          ? Number(
              (
                previousWeekCheckIns.reduce(
                  (sum, checkIn) =>
                    sum + (Number(checkIn.wellbeingScore) || 0),
                  0
                ) / previousWeekCheckIns.length
              ).toFixed(2)
            )
          : 0;

      const weeklyScoreChange =
        weeklyAverageScore - previousWeekAverageScore;

      let weeklyTrend = "Insufficient Data";

      if (weeklyCheckIns.length > 0 && previousWeekCheckIns.length > 0) {
        if (weeklyScoreChange > 0) {
          weeklyTrend = "Improving";
        } else if (weeklyScoreChange < 0) {
          weeklyTrend = "Declining";
        } else {
          weeklyTrend = "Stable";
        }
      }

    // Calculate recommendation statistics
    let totalRecommendations = 0;
    let completedRecommendations = 0;
    let savedRecommendations = 0;
    let pendingRecommendations = 0;
    let recommendationCompletionPercentage = 0;

    histories.forEach((history) => {
      history.recommendations.forEach((recommendation) => {
        totalRecommendations++;

        if (recommendation.status === "Completed") {
          completedRecommendations++;
        } else if (recommendation.status === "Saved") {
          savedRecommendations++;
        } else {
          pendingRecommendations++;
        }
      });
    });

    recommendationCompletionPercentage =
      totalRecommendations > 0
        ? Number(
            (
              (completedRecommendations / totalRecommendations) * 100
            ).toFixed(2)
          )
        : 0;

    // CSV escaping helper
    const escapeCSV = (value) => {
      const safeValue = String(value ?? "").replace(/"/g, '""');
      return `"${safeValue}"`;
    };

    const rows = [];

    rows.push(["WELLBEING AT WORK - PERSONAL REPORT"]);
    rows.push(["User Name", userName]);
    rows.push(["Generated At", new Date().toLocaleString()]);
    rows.push([]);
    rows.push(["WELLBEING OVERVIEW"]);
    rows.push(["Total Check-ins", totalCheckIns]);
    rows.push(["Average Wellbeing Score", averageWellbeingScore]);
    rows.push([
      "Overall Wellbeing Classification",
      wellbeingClassification,
    ]);
    rows.push(["Personalized Wellbeing Advice", personalizedAdvice]);
    rows.push([
      "Latest Wellbeing Score",
      latestCheckIn?.wellbeingScore ?? "N/A",
    ]);
    rows.push([
      "Latest Wellbeing Status",
      latestCheckIn?.wellbeingState ?? "N/A",
    ]);
    rows.push(["Average Stress Level", averageStressLevel]);
    rows.push(["Average Energy Level", averageEnergyLevel]);
    rows.push(["Average Workload", averageWorkload]);
    rows.push([]);
    rows.push(["WEEKLY WELLBEING TRENDS - LAST 7 DAYS"]);
    rows.push(["Check-ins This Week", weeklyCheckIns.length]);
    rows.push(["Average Wellbeing Score", weeklyAverageScore]);
    rows.push(["Average Stress Level", weeklyAverageStress]);
    rows.push(["Average Energy Level", weeklyAverageEnergy]);
    rows.push([]);
    rows.push(["Previous Week Average Score", previousWeekAverageScore]);
    rows.push(["Current Week Average Score", weeklyAverageScore]);
    rows.push(["Weekly Score Change", weeklyScoreChange]);
    rows.push(["Wellbeing Trend", weeklyTrend]);
    rows.push([]);
    rows.push(["CHECK-IN HISTORY"]);
    rows.push([
      "Date",
      "Wellbeing Score",
      "Wellbeing State",
      "Stress Level",
      "Energy Level",
      "Workload",
      "Hours Worked",
      "Meeting Count",
      "Break Duration",
      "Sleep Duration",
    ]);

    checkIns.forEach((checkIn) => {
      rows.push([
        checkIn.createdAt,
        checkIn.wellbeingScore,
        checkIn.wellbeingState,
        checkIn.stressLevel,
        checkIn.energyLevel,
        checkIn.workload,
        checkIn.hoursWorked,
        checkIn.meetingCount,
        checkIn.breakDuration,
        checkIn.sleepDuration,
      ]);
    });

    rows.push([]);
    rows.push(["TASK SUMMARY"]);
    rows.push(["Total Tasks", totalTasks]);
    rows.push(["Completed Tasks", completedTasks]);
    rows.push(["Pending Tasks", pendingTasks]);
    rows.push([
      "Task Completion Percentage",
      `${taskCompletionPercentage}%`,
    ]);

    rows.push([]);
    rows.push(["RECOMMENDATION SUMMARY"]);
    rows.push(["Total Recommendations", totalRecommendations]);
    rows.push(["Completed Recommendations", completedRecommendations]);
    rows.push(["Saved Recommendations", savedRecommendations]);
    rows.push(["Pending Recommendations", pendingRecommendations]);
    rows.push([
      "Recommendation Completion Percentage",
      `${recommendationCompletionPercentage}%`,
    ]);
    // Report footer
    rows.push([]);
    rows.push(["REPORT NOTES"]);
    rows.push([
      "Purpose",
      "This report summarizes personal workplace wellbeing, tasks, and recommendations.",
    ]);
    rows.push([
      "Data Privacy",
      "This report contains personal information. Keep it secure and do not share it without permission.",
    ]);
    rows.push([
      "Disclaimer",
      "This report is intended for personal awareness and is not a medical diagnosis.",
    ]);
    rows.push([]);
    rows.push(["End of Wellbeing Report"]);
    const csvContent = rows
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    // Add UTF-8 BOM for spreadsheet compatibility
    const csvWithBOM = "\uFEFF" + csvContent;

    // Create a safe filename from the user's name
    const safeUserName = userName
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    const fileName = `${safeUserName}_Wellbeing_Report.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    return res.status(200).send(csvWithBOM);
  } catch (error) {
    console.error("Wellbeing report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate wellbeing report",
    });
  }
};

module.exports = { downloadWellbeingReport };
