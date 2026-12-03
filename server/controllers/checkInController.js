const CheckIn = require("../models/CheckIn");
const Notification = require("../models/Notification");
const { calculateWellbeing } = require("../services/wellbeingService");
const { getBurnoutRisk } = require("../services/burnoutService");

// Create a check-in
const createCheckIn = async (req, res) => {
  try {
    const {
      stressLevel,
      energyLevel,
      workload,
      mood,
      hoursWorked,
      meetingCount,
      breakDuration,
      sleepDuration,
      personalNote,
    } = req.body;

    // Validate required fields
    if (
      stressLevel === undefined ||
      energyLevel === undefined ||
      workload === undefined ||
      !mood ||
      hoursWorked === undefined ||
      meetingCount === undefined ||
      breakDuration === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required check-in fields",
      });
    }

    // Calculate wellbeing score and state
    const { score, wellbeingState } = calculateWellbeing({
      stressLevel: Number(stressLevel),
      energyLevel: Number(energyLevel),
      workload: Number(workload),
      hoursWorked: Number(hoursWorked),
      meetingCount: Number(meetingCount),
      breakDuration: Number(breakDuration),
      sleepDuration:
        sleepDuration !== undefined && sleepDuration !== ""
          ? Number(sleepDuration)
          : undefined,
    });

    // Calculate burnout risk
    let burnoutRisk = null;

    try {
      burnoutRisk = await getBurnoutRisk({
        stressLevel: Number(stressLevel),
        energyLevel: Number(energyLevel),
        workload: Number(workload),
        hoursWorked: Number(hoursWorked),
        sleepDuration:
          sleepDuration !== undefined && sleepDuration !== ""
            ? Number(sleepDuration)
            : null,
        breakDuration: Number(breakDuration),
        meetingCount: Number(meetingCount),
        wellbeingScore: score,
      });
    } catch (burnoutError) {
      console.error("Burnout screening unavailable:", burnoutError.message);
    }

    // Save check-in
    const checkIn = await CheckIn.create({
      userId: req.user._id,
      stressLevel: Number(stressLevel),
      energyLevel: Number(energyLevel),
      workload: Number(workload),
      mood,
      hoursWorked: Number(hoursWorked),
      meetingCount: Number(meetingCount),
      breakDuration: Number(breakDuration),
      sleepDuration:
        sleepDuration !== undefined && sleepDuration !== ""
          ? Number(sleepDuration)
          : undefined,
      personalNote: personalNote || "",
      wellbeingScore: score,
      wellbeingState,
      burnoutRisk,
    });

    // Create notification for High burnout risk
    if (checkIn.burnoutRisk?.riskLevel === "High") {
      try {
        await Notification.create({
          userId: req.user._id,
          checkInId: checkIn._id,
          type: "Burnout Alert",
          title: "High Burnout Risk Detected",
          message:
            "Your latest wellbeing screening indicates a high burnout risk level. Review your burnout insights and consider taking recovery steps.",
          priority: "High",
        });
      } catch (notificationError) {
        console.error(
          "Burnout notification creation error:",
          notificationError.message
        );
      }
    }

    res.status(201).json({
      success: true,
      message: "Check-in saved successfully",
      checkIn,
    });
  } catch (error) {
    console.error("Create check-in error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to save check-in",
    });
  }
};

// Get current user's check-ins
const getCheckIns = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: checkIns.length,
      checkIns,
    });
  } catch (error) {
    console.error("Get check-ins error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch check-ins",
    });
  }
};

// Mark a burnout alert as reviewed
const markBurnoutAlertReviewed = async (req, res) => {
  try {
    const checkIn = await CheckIn.findOne({
      _id: req.params.id,
      userId: req.user._id,
      "burnoutRisk.riskLevel": "High",
    });

    if (!checkIn) {
      return res.status(404).json({
        success: false,
        message: "High-risk alert not found",
      });
    }

    checkIn.burnoutRisk.reviewStatus = "Reviewed";
    checkIn.burnoutRisk.reviewedAt = new Date();

    await checkIn.save();

    res.json({
      success: true,
      message: "Burnout alert marked as reviewed",
      checkIn,
    });
  } catch (error) {
    console.error("Review burnout alert error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update alert status",
    });
  }
};

module.exports = {
  createCheckIn,
  getCheckIns,
  markBurnoutAlertReviewed,
};