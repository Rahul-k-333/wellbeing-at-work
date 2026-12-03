
const { ChartJSNodeCanvas } = require("chartjs-node-canvas");

const chartCanvas = new ChartJSNodeCanvas({
  width: 700,
  height: 350,
  backgroundColour: "#ffffff",
});

const generateWellbeingCharts = async ({
  checkIns,
  totalTasks,
  completedTasks,
  pendingTasks,
  completedRecommendations,
  savedRecommendations,
  pendingRecommendations,
}) => {
  // Recent wellbeing score chart
  const recentCheckIns = [...checkIns]
    .reverse()
    .slice(-7);

  const labels = recentCheckIns.map((item) =>
    new Date(item.createdAt).toLocaleDateString()
  );

  const wellbeingChart = await chartCanvas.renderToBuffer({
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Wellbeing Score",
          data: recentCheckIns.map((item) => item.wellbeingScore),
          borderColor: "#0D9488",
          backgroundColor: "rgba(13,148,136,0.15)",
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Recent Wellbeing Score",
        },
      },
      scales: {
        y: {
          min: 0,
          max: 100,
        },
      },
    },
  });

  // Stress and energy chart
  const stressEnergyChart = await chartCanvas.renderToBuffer({
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Stress",
          data: recentCheckIns.map((item) => item.stressLevel),
          borderColor: "#DC2626",
          tension: 0.3,
        },
        {
          label: "Energy",
          data: recentCheckIns.map((item) => item.energyLevel),
          borderColor: "#2563EB",
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Stress and Energy Levels",
        },
      },
      scales: {
        y: {
          min: 0,
          max: 10,
        },
      },
    },
  });

  // Task completion chart
  const taskChart = await chartCanvas.renderToBuffer({
    type: "doughnut",
    data: {
      labels: ["Completed", "Pending"],
      datasets: [
        {
          data: [completedTasks, pendingTasks],
          backgroundColor: ["#0D9488", "#F59E0B"],
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: `Task Completion (${totalTasks} Total)`,
        },
      },
    },
  });

  // Recommendation progress chart
  const recommendationChart = await chartCanvas.renderToBuffer({
    type: "doughnut",
    data: {
      labels: ["Completed", "Saved", "Pending"],
      datasets: [
        {
          data: [
            completedRecommendations,
            savedRecommendations,
            pendingRecommendations,
          ],
          backgroundColor: ["#0D9488", "#2563EB", "#F59E0B"],
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Recommendation Progress",
        },
      },
    },
  });

  return {
    wellbeingChart,
    stressEnergyChart,
    taskChart,
    recommendationChart,
  };
};

module.exports = { generateWellbeingCharts };
