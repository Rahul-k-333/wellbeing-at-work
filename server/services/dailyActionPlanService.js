
const generateDailyActionPlan = (checkIn, recommendations = []) => {
  if (!checkIn) {
    return {
      date: new Date(),
      message:
        "Complete your first wellbeing check-in to receive a personalized action plan.",
      actions: [],
    };
  }

  const actions = [];

  const addAction = (title, description, priority = "Medium") => {
    const normalizedTitle = title.toLowerCase().trim();

    const alreadyExists = actions.some(
      (action) =>
        action.title.toLowerCase().trim() === normalizedTitle
    );

    if (!alreadyExists && actions.length < 5) {
      actions.push({
        title,
        description,
        priority,
        completed: false,
      });
    }
  };

  const riskLevel = checkIn.burnoutRisk?.riskLevel;
  const contributingFactors =
    checkIn.burnoutRisk?.contributingFactors || [];

  // 1. Burnout risk-based personalization

  if (riskLevel === "High") {
    addAction(
      "Start with a manageable workload",
      "Your screening indicates a high burnout risk level. Focus on essential responsibilities, discuss workload support where possible, and avoid taking on unnecessary tasks.",
      "High"
    );

    addAction(
      "Schedule recovery breaks",
      "Take short breaks between demanding tasks. Give yourself time to step away from work and recover.",
      "High"
    );
  } else if (riskLevel === "Moderate") {
    addAction(
      "Prevent workload overload",
      "Your screening indicates a moderate burnout risk level. Prioritize important tasks and balance demanding work with recovery time.",
      "High"
    );
  } else if (riskLevel === "Low") {
    addAction(
      "Maintain healthy work habits",
      "Your screening indicates a low burnout risk level. Continue maintaining regular breaks, manageable working hours, and a balanced routine.",
      "Low"
    );
  }

  // 2. Actions based on burnout contributing factors

  const factorActions = {
    "High stress": {
      title: "Practice stress management",
      description:
        "Your screening identified stress as a contributing factor. Take a short pause, break demanding work into smaller steps, and use a comfortable relaxation technique.",
      priority: "High",
    },

    "Low energy": {
      title: "Restore your energy",
      description:
        "Your screening identified low energy as a contributing factor. Take a short recovery break, drink water, and keep your immediate workload manageable.",
      priority: "High",
    },

    "High workload": {
      title: "Review your workload",
      description:
        "Your screening identified workload pressure. Identify essential tasks and consider discussing priorities or additional support with your manager.",
      priority: "High",
    },

    "Long working hours": {
      title: "Set a healthy work boundary",
      description:
        "Your screening identified extended working hours. Avoid unnecessary overtime and make time for recovery after work.",
      priority: "High",
    },

    "Insufficient sleep": {
      title: "Prioritize adequate rest",
      description:
        "Your screening identified insufficient sleep as a contributing factor. Protect your usual sleep schedule and avoid unnecessary late-night work.",
      priority: "High",
    },

    "Insufficient breaks": {
      title: "Plan regular recovery breaks",
      description:
        "Your screening identified limited break time. Schedule short breaks away from your workstation throughout the workday.",
      priority: "Medium",
    },

    "High meeting load": {
      title: "Protect uninterrupted focus time",
      description:
        "Your screening identified a high meeting load. Where possible, group meetings and reserve uninterrupted time for important work.",
      priority: "Medium",
    },

    "Low wellbeing score": {
      title: "Focus on overall wellbeing",
      description:
        "Your screening identified a low wellbeing score. Review your stress, energy, workload, and recovery habits, and consider seeking appropriate support.",
      priority: "High",
    },
  };

  contributingFactors.forEach((factor) => {
    const action = factorActions[factor];

    if (action) {
      addAction(
        action.title,
        action.description,
        action.priority
      );
    }
  });

  // 3. Individual check-in based actions

  if (checkIn.stressLevel >= 8) {
    addAction(
      "Take a recovery break",
      "Step away from your screen for 5–10 minutes and try slow, comfortable breathing.",
      "High"
    );
  } else if (checkIn.stressLevel >= 6) {
    addAction(
      "Create breathing space",
      "Add a short break between demanding tasks to help manage your stress.",
      "Medium"
    );
  }

  if (checkIn.energyLevel <= 3) {
    addAction(
      "Give yourself time to recharge",
      "Take a short break, drink water, and consider a balanced snack if needed.",
      "High"
    );
  } else if (checkIn.energyLevel <= 5) {
    addAction(
      "Protect your energy",
      "Focus on important tasks first and avoid unnecessary additional work.",
      "Medium"
    );
  }

  if (checkIn.workload >= 8 || checkIn.hoursWorked >= 9) {
    addAction(
      "Prioritize essential work",
      "Choose the two most important tasks and postpone or delegate less urgent work where possible.",
      "High"
    );
  }

  if (checkIn.meetingCount >= 5) {
    addAction(
      "Create focus time",
      "Reserve a short meeting-free block if your schedule allows.",
      "Medium"
    );
  }

  if (checkIn.breakDuration < 30) {
    addAction(
      "Schedule a proper break",
      "Plan a break away from your work area during the rest of your workday.",
      "Medium"
    );
  }

  if (
    checkIn.sleepDuration !== undefined &&
    checkIn.sleepDuration !== null &&
    checkIn.sleepDuration < 6
  ) {
    addAction(
      "Keep today's workload manageable",
      "Prioritize essential work and aim for a consistent sleep routine tonight.",
      "High"
    );
  }

  // 4. Add existing personalized recommendations

  recommendations
    .filter((item) => item.status !== "Completed")
    .forEach((item) => {
      addAction(
        item.title,
        item.message,
        item.priority || "Medium"
      );
    });

  // 5. Default action when no specific action is generated

  if (actions.length === 0) {
    addAction(
      "Maintain your wellbeing routine",
      "Keep a balanced pace, take regular breaks, and check in with yourself during the day.",
      "Low"
    );
  }

  // 6. Sort actions by priority

  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  actions.sort(
    (a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  return {
    date: new Date(),
    message:
      "Your action plan is personalized using your wellbeing check-in, burnout screening, contributing factors, and recommendations.",
    actions: actions.slice(0, 5),
  };
};

module.exports = { generateDailyActionPlan };
