
const PDFDocument = require("pdfkit");
const CheckIn = require("../models/CheckIn");
const Task = require("../models/Task");
const RecommendationHistory = require("../models/RecommendationHistory");
const { generateWellbeingCharts } = require("../services/wellbeingChartService");

const downloadWellbeingPdf = async (req, res) => {
  try {
    const userId = req.user._id;
    const userName = req.user.name || "User";

    const range = req.query.range || "all";
    const rangeLabels = {
      "7": "Last 7 Days",
      "30": "Last 30 Days",
      "90": "Last 90 Days",
      all: "All Time",
    };

    const reportPeriod = rangeLabels[range];

    const validRanges = ["7", "30", "90", "all"];

    if (!validRanges.includes(range)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report date range",
      });
    }

    const startDate = new Date();

    if (range !== "all") {
      startDate.setDate(startDate.getDate() - Number(range));
    }

    const dateFilter =
      range === "all" ? {} : { createdAt: { $gte: startDate } };

    const [checkIns, tasks, histories] = await Promise.all([
      CheckIn.find({ userId, ...dateFilter }).sort({ createdAt: -1 }),
      Task.find({ userId, ...dateFilter }),
      RecommendationHistory.find({ userId, ...dateFilter }),
    ]);

    // Wellbeing statistics
    const totalCheckIns = checkIns.length;

    const getAverage = (field, records) => {
      if (records.length === 0) return 0;

      const total = records.reduce(
        (sum, item) => sum + (Number(item[field]) || 0),
        0
      );

      return Number((total / records.length).toFixed(2));
    };

    const averageScore = getAverage("wellbeingScore", checkIns);
    const averageStress = getAverage("stressLevel", checkIns);
    const averageEnergy = getAverage("energyLevel", checkIns);
    const averageWorkload = getAverage("workload", checkIns);

    const latestCheckIn = checkIns[0];

    // Wellbeing classification
    let classification = "No Data";

    if (totalCheckIns > 0) {
      if (averageScore >= 80) classification = "Excellent";
      else if (averageScore >= 60) classification = "Good";
      else if (averageScore >= 40) classification = "Needs Improvement";
      else classification = "Critical";
    }

    // Task statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.completed
    ).length;
    const pendingTasks = totalTasks - completedTasks;

    const taskCompletion = totalTasks > 0
      ? ((completedTasks / totalTasks) * 100).toFixed(2)
      : 0;

    // Recommendation statistics
    let totalRecommendations = 0;
    let completedRecommendations = 0;
    let savedRecommendations = 0;
    let pendingRecommendations = 0;

    histories.forEach((history) => {
      history.recommendations.forEach((recommendation) => {
        totalRecommendations++;

        if (recommendation.status === "Completed") {
          completedRecommendations++;
        } else if (recommendation.status === "Saved") {
          savedRecommendations++;
        } else {
          pendingRecommendations++;
        }
      });
    });

    const recommendationCompletion =
      totalRecommendations > 0
        ? (
            (completedRecommendations / totalRecommendations) * 100
          ).toFixed(2)
        : 0;

    // Weekly statistics
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);

    const weeklyCheckIns = checkIns.filter(
      (item) => new Date(item.createdAt) >= sevenDaysAgo
    );

    const previousWeekCheckIns = checkIns.filter((item) => {
      const date = new Date(item.createdAt);
      return date >= fourteenDaysAgo && date < sevenDaysAgo;
    });

    const weeklyAverageScore = getAverage(
      "wellbeingScore",
      weeklyCheckIns
    );

    const previousWeekAverageScore = getAverage(
      "wellbeingScore",
      previousWeekCheckIns
    );

    const weeklyChange =
      weeklyAverageScore - previousWeekAverageScore;

    let weeklyTrend = "Insufficient Data";

    if (weeklyCheckIns.length > 0 && previousWeekCheckIns.length > 0) {
      if (weeklyChange > 0) weeklyTrend = "Improving";
      else if (weeklyChange < 0) weeklyTrend = "Declining";
      else weeklyTrend = "Stable";
    }

    // Personalized advice
    let advice = "Complete a check-in to receive personalized advice.";

    if (totalCheckIns > 0) {
      if (averageScore >= 80) {
        advice = "Excellent work! Maintain your healthy work-life balance and positive habits.";
      } else if (averageScore >= 60) {
        advice = "Your wellbeing is good. Continue taking regular breaks and maintaining a balanced workload.";
      } else if (averageScore >= 40) {
        advice = "Consider reducing workload pressure, taking more breaks, and improving your recovery routine.";
      } else {
        advice = "Your wellbeing needs attention. Prioritize rest, reduce work pressure where possible, and consider seeking appropriate support.";
      }
    }

    // Generate report charts
    const charts = await generateWellbeingCharts({
    checkIns,
    totalTasks,
    completedTasks,
    pendingTasks,
    completedRecommendations,
    savedRecommendations,
    pendingRecommendations,
    });

    // Create PDF
    const safeName = userName
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    const fileName = `${safeName}_Wellbeing_Report.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 50,
        bottom: 50,
        left: 50,
        right: 50,
      },
      bufferPages: true,
    });

    doc.pipe(res);

    // Professional PDF Cover Page

    // Top banner
    doc
      .rect(0, 0, 595, 300)
      .fill("#0F766E");

    doc
      .fontSize(30)
      .fillColor("#FFFFFF")
      .text("WELLBEING", 50, 90, {
        align: "center",
        width: 495,
      });

    doc
      .fontSize(30)
      .fillColor("#FFFFFF")
      .text("AT WORK", 50, 130, {
        align: "center",
        width: 495,
      });

    doc
      .fontSize(14)
      .fillColor("#CCFBF1")
      .text("PERSONAL WELLBEING REPORT", 50, 195, {
        align: "center",
        width: 495,
      });

    // Employee details
    doc
      .fontSize(17)
      .fillColor("#0F172A")
      .text("REPORT DETAILS", 60, 350);

    doc
      .fontSize(11)
      .fillColor("#334155")
      .text(`Employee Name: ${userName}`, 60, 390);

    doc.text(`Generated On: ${now.toLocaleString()}`, 60, 415);
    doc.text(`Report Period: ${reportPeriod}`, 60, 440);
    // Wellbeing summary
    doc
      .roundedRect(50, 475, 495, 145, 12)
      .fill("#F0FDFA");

    doc
      .fontSize(14)
      .fillColor("#0F766E")
      .text("WELLBEING SUMMARY", 70, 495);

    doc
      .fontSize(12)
      .fillColor("#334155")
      .text(`Average Wellbeing Score: ${averageScore} / 100`, 70, 530);

    doc.text(`Overall Classification: ${classification}`, 70, 555);

    doc.text(`Total Check-ins: ${totalCheckIns}`, 70, 580);

    // Confidentiality note
    doc
      .fontSize(9)
      .fillColor("#64748B")
      .text(
        "CONFIDENTIAL | For personal workplace wellbeing awareness",
        50,
        730,
        {
          align: "center",
          width: 495,
        }
      );

    // Start report content on a new page
    doc.addPage();
    doc.y = 50;
    // Section helper
    const addSection = (title) => {
      doc.moveDown(0.8);
      doc
        .fontSize(15)
        .fillColor("#0F766E")
        .text(title);

      doc.moveDown(0.5);
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .strokeColor("#CBD5E1")
        .stroke();

      doc.moveDown(0.5);
    };

    // Row helper
    const addRow = (label, value) => {
      if (doc.y > 720) {
        doc.addPage();
      }

      doc
        .fontSize(10)
        .fillColor("#334155")
        .text(label, 55, doc.y, {
          continued: true,
          width: 260,
        })
        .fillColor("#0F172A")
        .text(String(value), {
          width: 270,
        });

      doc.moveDown(0.3);
    };

    // Wellbeing overview
    addSection("1. WELLBEING OVERVIEW");

    addRow("Total Check-ins", totalCheckIns);
    addRow("Average Wellbeing Score", averageScore);
    addRow(
      "Latest Wellbeing Score",
      latestCheckIn?.wellbeingScore ?? "N/A"
    );
    addRow(
      "Latest Wellbeing Status",
      latestCheckIn?.wellbeingState ?? "N/A"
    );
    addRow("Overall Classification", classification);
    addRow("Average Stress Level", averageStress);
    addRow("Average Energy Level", averageEnergy);
    addRow("Average Workload", averageWorkload);

    // Weekly analysis
    addSection("2. WEEKLY WELLBEING ANALYSIS");

    addRow("Check-ins This Week", weeklyCheckIns.length);
    addRow("Current Week Average Score", weeklyAverageScore);
    addRow("Previous Week Average Score", previousWeekAverageScore);
    addRow("Weekly Score Change", weeklyChange.toFixed(2));
    addRow("Wellbeing Trend", weeklyTrend);

    // Personalized advice
    addSection("3. PERSONALIZED WELLBEING ADVICE");

    doc
      .fontSize(10)
      .fillColor("#334155")
      .text(advice, {
        width: 490,
        lineGap: 5,
      });

    // Task analysis
    addSection("4. TASK ANALYSIS");

    addRow("Total Tasks", totalTasks);
    addRow("Completed Tasks", completedTasks);
    addRow("Pending Tasks", pendingTasks);
    addRow("Task Completion Percentage", `${taskCompletion}%`);

    // Recommendation analysis
    addSection("5. RECOMMENDATION ANALYSIS");

    addRow("Total Recommendations", totalRecommendations);
    addRow("Completed Recommendations", completedRecommendations);
    addRow("Saved Recommendations", savedRecommendations);
    addRow("Pending Recommendations", pendingRecommendations);
    addRow(
      "Recommendation Completion",
      `${recommendationCompletion}%`
    );

    
    // Visual analytics section
    addSection("6. VISUAL ANALYTICS");

    const addChartToPdf = (title, chartBuffer) => {
    // Start a new page if insufficient space remains
    if (doc.y > 470) {
        doc.addPage();
    }

    doc
        .fontSize(11)
        .fillColor("#334155")
        .text(title);

    const imageY = doc.y + 8;

    doc.image(chartBuffer, 55, imageY, {
        width: 485,
    });

    doc.y = imageY + 255;
    doc.moveDown(0.5);
    };

    // Wellbeing score chart
    addChartToPdf(
    "Wellbeing Score Trend",
    charts.wellbeingChart
    );

    // Stress and energy chart
    addChartToPdf(
    "Stress and Energy Analysis",
    charts.stressEnergyChart
    );

    // Task completion chart
    addChartToPdf(
    "Task Completion Analysis",
    charts.taskChart
    );

    // Recommendation progress chart
    addChartToPdf(
    "Recommendation Progress Analysis",
    charts.recommendationChart
    );

    // Recent check-in history
    addSection("7. RECENT CHECK-IN HISTORY");

    if (checkIns.length === 0) {
      doc.fontSize(10).fillColor("#64748B")
        .text("No check-in records available.");
    } else {
      checkIns.slice(0, 10).forEach((item, index) => {
        if (doc.y > 700) {
          doc.addPage();
        }

        doc
          .fontSize(10)
          .fillColor("#0F172A")
          .text(`Check-in ${index + 1}`);

        addRow(
          "Date",
          new Date(item.createdAt).toLocaleDateString()
        );
        addRow("Wellbeing Score", item.wellbeingScore);
        addRow("Stress Level", item.stressLevel);
        addRow("Energy Level", item.energyLevel);
        addRow("Workload", item.workload);

        doc.moveDown(0.4);
      });
    }

    // Disclaimer
    addSection("8. REPORT DISCLAIMER");

    doc
      .fontSize(9)
      .fillColor("#64748B")
      .text(
        "This report is intended for personal workplace wellbeing awareness. It is not a medical diagnosis. Keep this report secure because it contains personal information.",
        { width: 490, lineGap: 4 }
      );

    // Add consistent footer to every PDF page
    const pages = doc.bufferedPageRange();

    for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);

    doc
        .save()
        .fontSize(8)
        .fillColor("#94A3B8")
        .text(
        `Wellbeing at Work | ${userName} | Page ${i + 1} of ${pages.count}`,
        50,
        790,
        {
            width: 495,
            align: "center",
            lineBreak: false,
        }
        )
        .restore();
    }

    doc.end();
  } catch (error) {
    console.error("PDF report error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate PDF report",
      });
    }

    res.end();
  }
};

module.exports = { downloadWellbeingPdf };
