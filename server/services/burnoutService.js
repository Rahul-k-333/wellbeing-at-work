
const getBurnoutRisk = async (checkIn) => {
  try {
    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        stressLevel: checkIn.stressLevel,
        energyLevel: checkIn.energyLevel,
        workload: checkIn.workload,
        hoursWorked: checkIn.hoursWorked,
        sleepDuration: checkIn.sleepDuration ?? null,
        breakDuration: checkIn.breakDuration,
        meetingCount: checkIn.meetingCount,
        wellbeingScore: checkIn.wellbeingScore,
      }),
    });

    if (!response.ok) {
      throw new Error(`Burnout API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Burnout screening service error:", error);
    throw error;
  }
};

module.exports = { getBurnoutRisk };
