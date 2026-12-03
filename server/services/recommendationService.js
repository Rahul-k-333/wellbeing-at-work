const generateRecommendations = ({
  stressLevel,
  energyLevel,
  workload,
  hoursWorked,
  meetingCount,
  breakDuration,
  sleepDuration,
  wellbeingState,
  burnoutRiskLevel,
  burnoutRiskScore,
}) => {
  const recommendations = [];

  // High stress
  if (stressLevel >= 8) {
    recommendations.push({
      type: "Stress",
      priority: "High",
      title: "Take a short recovery break",
      message:
        "Your reported stress level is high. Consider stepping away from work for 10–15 minutes before continuing.",
    });
  } else if (stressLevel >= 6) {
    recommendations.push({
      type: "Stress",
      priority: "Medium",
      title: "Create some breathing space",
      message:
        "Your stress level is elevated. Consider adding a short break between demanding tasks.",
    });
  }

  // Low energy
  if (energyLevel <= 3) {
    recommendations.push({
      type: "Energy",
      priority: "High",
      title: "Prioritize recovery",
      message:
        "Your reported energy level is low. Consider reducing non-essential tasks and taking time to recharge.",
    });
  } else if (energyLevel <= 5) {
    recommendations.push({
      type: "Energy",
      priority: "Medium",
      title: "Protect your energy",
      message:
        "Your energy level is below your usual range. Focus on the most important tasks first.",
    });
  }

  // High workload
  if (workload >= 8) {
    recommendations.push({
      type: "Workload",
      priority: "High",
      title: "Reduce task overload",
      message:
        "Your reported workload is high. Break large tasks into smaller steps and focus on the highest-priority items first.",
    });
  } else if (workload >= 6) {
    recommendations.push({
      type: "Workload",
      priority: "Medium",
      title: "Prioritize your workload",
      message:
        "Your workload is elevated. Consider identifying the two or three most important tasks for today.",
    });
  }

  // Long working hours
  if (hoursWorked > 10) {
    recommendations.push({
      type: "Work Hours",
      priority: "High",
      title: "Review your working hours",
      message:
        "You reported a long workday. Consider scheduling recovery time and avoiding unnecessary additional work.",
    });
  } else if (hoursWorked > 8) {
    recommendations.push({
      type: "Work Hours",
      priority: "Medium",
      title: "Watch continuous work time",
      message:
        "You have worked beyond a typical 8-hour day. Consider taking adequate breaks before continuing.",
    });
  }

  // Meetings
  if (meetingCount >= 10) {
    recommendations.push({
      type: "Meetings",
      priority: "Medium",
      title: "Protect focus time",
      message:
        "You reported many meetings today. Consider reserving uninterrupted time for important tasks.",
    });
  } else if (meetingCount >= 7) {
    recommendations.push({
      type: "Meetings",
      priority: "Low",
      title: "Balance meetings and focus work",
      message:
        "Your meeting load is relatively high. Try to keep some time available for focused work.",
    });
  }

  // Breaks
  if (breakDuration < 15) {
    recommendations.push({
      type: "Breaks",
      priority: "High",
      title: "Schedule a proper break",
      message:
        "You reported very little break time. Consider taking a short break before continuing with demanding work.",
    });
  } else if (breakDuration < 30) {
    recommendations.push({
      type: "Breaks",
      priority: "Medium",
      title: "Add more recovery time",
      message:
        "Your break time is relatively low. Consider adding another short break during your workday.",
    });
  }

  // Sleep
  if (
    sleepDuration !== undefined &&
    sleepDuration !== null
  ) {
    if (sleepDuration < 5) {
      recommendations.push({
        type: "Sleep",
        priority: "High",
        title: "Prioritize rest",
        message:
          "You reported very little sleep. Consider prioritizing adequate rest before taking on additional workload.",
      });
    } else if (sleepDuration < 6) {
      recommendations.push({
        type: "Sleep",
        priority: "Medium",
        title: "Protect your rest",
        message:
          "Your reported sleep duration is relatively low. Consider protecting your usual rest period.",
      });
    }
  }

  // Burnout risk-based recommendations
  if (burnoutRiskLevel === "High") {
    recommendations.push({
      type: "Burnout Prevention",
      priority: "High",
      title: "Create a recovery plan",
      message:
        "Your burnout screening indicates a high risk level. Consider reducing non-essential tasks, taking regular recovery breaks, and discussing workload support with your manager.",
    });
  } else if (burnoutRiskLevel === "Moderate") {
    recommendations.push({
      type: "Burnout Prevention",
      priority: "Medium",
      title: "Take preventive action",
      message:
        "Your burnout screening indicates a moderate risk level. Try balancing demanding tasks with recovery time and monitor your stress and energy levels.",
    });
  } else if (burnoutRiskLevel === "Low") {
    recommendations.push({
      type: "Burnout Prevention",
      priority: "Low",
      title: "Maintain healthy work habits",
      message:
        "Your burnout screening indicates a low risk level. Continue maintaining regular breaks, manageable working hours, and a balanced routine.",
    });
  }

  // Balanced state
  if (
    recommendations.length === 0 &&
    wellbeingState === "Balanced"
  ) {
    recommendations.push({
      type: "General",
      priority: "Low",
      title: "Maintain your current routine",
      message:
        "Your current check-in signals appear relatively balanced. Continue monitoring your workload, energy and breaks.",
    });
  }

  // Prioritize high-priority recommendations
  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  recommendations.sort(
    (a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  // Maximum of 5 recommendations
  return recommendations.slice(0, 5);
};

module.exports = {
  generateRecommendations,
};