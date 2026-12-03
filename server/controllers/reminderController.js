
const User = require("../models/User");

const updateReminderSettings = async (req, res) => {
  try {
    const { enabled, reminderTime } = req.body;

    if (
      typeof enabled !== "boolean" ||
      typeof reminderTime !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid reminder settings are required",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.reminderSettings.enabled = enabled;
    user.reminderSettings.reminderTime = reminderTime;

    await user.save();

    return res.json({
      success: true,
      reminderSettings: user.reminderSettings,
      message: "Reminder settings updated successfully",
    });
  } catch (error) {
    console.error("Update reminder settings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update reminder settings",
    });
  }
};

const getReminderSettings = async (req, res) => {
  try {
    return res.json({
      success: true,
      reminderSettings: req.user.reminderSettings,
    });
  } catch (error) {
    console.error("Get reminder settings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reminder settings",
    });
  }
};

module.exports = {
  updateReminderSettings,
  getReminderSettings,
};
