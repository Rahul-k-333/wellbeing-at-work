const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const checkInRoutes = require("./routes/checkInRoutes");
const taskRoutes = require("./routes/taskRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const recommendationHistoryRoutes = require("./routes/recommendationHistoryRoutes");
const recommendationAnalyticsRoutes = require("./routes/recommendationAnalyticsRoutes");
const dailyActionPlanRoutes = require("./routes/dailyActionPlanRoutes");
const reminderRoutes = require("./routes/reminderRoutes");
const wellbeingReportRoutes = require("./routes/wellbeingReportRoutes");
const wellbeingPdfRoutes = require("./routes/wellbeingPdfRoutes");
const emailReportRoutes = require("./routes/emailReportRoutes");
const emailHistoryRoutes = require("./routes/emailHistoryRoutes");
const app = express();

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/checkins", checkInRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);
app.use(
  "/api/recommendations",
  recommendationRoutes
);
app.use(
  "/api/recommendation-history",
  recommendationHistoryRoutes
);
app.use("/api/recommendation-analytics", recommendationAnalyticsRoutes);
app.use("/api/daily-action-plan", dailyActionPlanRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/wellbeing-report", wellbeingReportRoutes);
app.use("/api/wellbeing-pdf", wellbeingPdfRoutes);
app.use("/api/email-report", emailReportRoutes);
app.use("/api/email-history", emailHistoryRoutes);
// Basic test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Wellbeing at Work API is running",
    database: "MongoDB",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});