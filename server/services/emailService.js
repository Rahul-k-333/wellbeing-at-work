const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendWellbeingReportEmail = async ({
  recipient,
  userName,
  reportPeriod,
  pdfBuffer,
}) => {
  const mailOptions = {
    from: `"Wellbeing at Work" <${process.env.EMAIL_USER}>`,
    to: recipient,
    subject: "Your Wellbeing at Work Report",
    text: `Hello ${userName},

Your ${reportPeriod} Wellbeing at Work report is attached.

Please keep this report confidential.

Regards,
Wellbeing at Work Team`,
    attachments: [
      {
        filename: "Wellbeing_Report.pdf",
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  };

  return transporter.sendMail(mailOptions);
};

module.exports = { sendWellbeingReportEmail };