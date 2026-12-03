const generateDailyActionPlan = (checkIn, recommendations = []) => {
  if (!checkIn) {
    return {
      date: new Date(),
      message: "Complete your first wellbeing check-in to receive a personalized action plan.",
      actions: [],
    };
  }

  const actions = [];
  const addAction = (title, description, priority = "Medium") => {
    actions.push({
      title,
      description,
      priority,
      completed: false,
    });
  };

  // Prioritize actions based on the latest wellbeing check-in.
  if (checkIn.stressLevel >= 8) {
    addAction(
      "Take a short recovery break",
      "Step away from your screen for 5–10 minutes and try slow, comfortable breathing.",
      "High"
    );
  }

  if (checkIn.energyLevel <= 3) {
    addAction(
      "Restore your energy",
      "Take a short break, drink water, and consider a balanced snack if needed.",
      "High"
    );
  }

  if (checkIn.workload >= 8 || checkIn.hoursWorked >= 9) {
    addAction(
      "Reduce today's workload",
      "Choose the two most important tasks and postpone or delegate less urgent work where possible.",
      "High"
    );
  }

  if (checkIn.meetingCount >= 5) {
    addAction(
      "Create meeting-free time",
      "Reserve a short focus block between meetings if your schedule allows.",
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
      "Keep tasks manageable",
      "Prioritize essential work today and aim for a consistent sleep routine tonight.",
      "High"
    );
  }

  // Reuse relevant existing recommendations without duplicating their titles.
  recommendations
    .filter((item) => item.status !== "Completed")
    .forEach((item) => {
      const alreadyIncluded = actions.some(
        (action) => action.title.toLowerCase() === item.title.toLowerCase()
      );

      if (!alreadyIncluded && actions.length < 5) {
        addAction(item.title, item.message, item.priority || "Medium");
      }
    });

  if (actions.length === 0) {
    addAction(
      "Maintain your wellbeing routine",
      "Keep a balanced pace, take regular breaks, and check in with yourself during the day.",
      "Low"
    );
  }

  return {
    date: new Date(),
    message: "Your action plan is based on your latest wellbeing check-in.",
    actions: actions.slice(0, 5),
  };
};

module.exports = { generateDailyActionPlan };