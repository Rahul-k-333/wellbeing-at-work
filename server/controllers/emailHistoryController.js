const EmailReport = require("../models/EmailReport");

const getEmailHistory = async (req, res) => {
  try {
    const history = await EmailReport.find({
      userId: req.user._id,
    }).sort({ sentAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Email history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch email history",
    });
  }
};

module.exports = { getEmailHistory };