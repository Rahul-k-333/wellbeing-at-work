
const { sendWellbeingReportEmail } = require("../services/emailService");
const EmailReport = require("../models/EmailReport");

const emailReportController = async (req, res) => {
  try {
    const userName = req.user.name || "User";
    const recipient = req.user.email;
    const reportPeriod = req.query.range || "all";
    const pdfBuffer = req.body;

    const validRanges = ["7", "30", "90", "all"];

    if (!validRanges.includes(reportPeriod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report date range",
      });
    }

    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: "Registered email address not found",
      });
    }

    if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "PDF attachment is missing",
      });
    }

    const rangeLabels = {
      "7": "Last 7 Days",
      "30": "Last 30 Days",
      "90": "Last 90 Days",
      all: "All Time",
    };

    // Attempt to send email
    try {
      await sendWellbeingReportEmail({
        recipient,
        userName,
        reportPeriod: rangeLabels[reportPeriod],
        pdfBuffer,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);

      // Save failed email attempt
      await EmailReport.create({
        userId: req.user._id,
        recipient,
        reportPeriod: rangeLabels[reportPeriod],
        status: "Failed",
      });

      return res.status(500).json({
        success: false,
        message: "Email sending failed. Please try again.",
      });
    }

    // Save successful email attempt
    await EmailReport.create({
      userId: req.user._id,
      recipient,
      reportPeriod: rangeLabels[reportPeriod],
      status: "Sent",
    });

    return res.status(200).json({
      success: true,
      message: `PDF report sent successfully to ${recipient}`,
    });

  } catch (error) {
    console.error("Email report error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process PDF report",
    });
  }
};

module.exports = { emailReportController };
