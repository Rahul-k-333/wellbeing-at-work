const calculateWellbeing = ({
  stressLevel,
  energyLevel,
  workload,
  hoursWorked,
  meetingCount,
  breakDuration,
  sleepDuration,
}) => {
  // Convert negative factors into positive wellbeing contributions

  const stressScore = (10 - stressLevel) * 10;
  const energyScore = energyLevel * 10;
  const workloadScore = (10 - workload) * 10;

  // Work-hour contribution
  let hoursScore;

  if (hoursWorked <= 6) {
    hoursScore = 100;
  } else if (hoursWorked <= 8) {
    hoursScore = 85;
  } else if (hoursWorked <= 10) {
    hoursScore = 65;
  } else {
    hoursScore = 40;
  }

  // Meeting contribution
  let meetingScore;

  if (meetingCount <= 3) {
    meetingScore = 100;
  } else if (meetingCount <= 6) {
    meetingScore = 85;
  } else if (meetingCount <= 9) {
    meetingScore = 65;
  } else {
    meetingScore = 45;
  }

  // Break contribution
  let breakScore;

  if (breakDuration >= 45) {
    breakScore = 100;
  } else if (breakDuration >= 30) {
    breakScore = 85;
  } else if (breakDuration >= 15) {
    breakScore = 65;
  } else {
    breakScore = 40;
  }

  // Sleep contribution
  let sleepScore = 75;

  if (sleepDuration !== undefined && sleepDuration !== null) {
    if (sleepDuration >= 7 && sleepDuration <= 9) {
      sleepScore = 100;
    } else if (sleepDuration >= 6) {
      sleepScore = 80;
    } else if (sleepDuration >= 5) {
      sleepScore = 60;
    } else {
      sleepScore = 40;
    }
  }

  // Weighted wellbeing score
  const score = Math.round(
    stressScore * 0.20 +
      energyScore * 0.20 +
      workloadScore * 0.20 +
      hoursScore * 0.10 +
      meetingScore * 0.10 +
      breakScore * 0.10 +
      sleepScore * 0.10
  );

  // Determine wellbeing state
  let wellbeingState;

  if (stressLevel >= 8 && energyLevel <= 4) {
    wellbeingState = "Recovery Needed";
  } else if (workload >= 8) {
    wellbeingState = "High Workload";
  } else if (stressLevel >= 7 || breakDuration < 15) {
    wellbeingState = "Needs a Break";
  } else {
    wellbeingState = "Balanced";
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    wellbeingState,
  };
};

module.exports = {
  calculateWellbeing,
};