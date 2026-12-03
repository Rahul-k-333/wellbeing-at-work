import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import axios from "axios";

import {

  Activity,

  ArrowRight,

  BarChart3,

  CheckCircle2,

  Clock3,

  Coffee,

  Download,

  ListTodo,

  Loader2,

  Plus,

  Sparkles,

  Target,

  TrendingUp,

  X,

  History,

} from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type CheckIn = {
  _id: string;
  stressLevel: number;
  energyLevel: number;
  workload: number;
  mood: string;
  hoursWorked: number;
  meetingCount: number;
  breakDuration: number;
  sleepDuration?: number;
  wellbeingScore: number;
  wellbeingState: string;
  burnoutRisk?: {
    riskScore: number;
    riskLevel: "Low" | "Moderate" | "High";
    contributingFactors: string[];
    recommendation: string;
    modelType?: string;
    reviewStatus?: "New" | "Reviewed";
    reviewedAt?: string | null;
  } | null;
  createdAt: string;
};

type Task = {

  _id: string;

  title: string;

  priority: "Low" | "Medium" | "High";

  completed: boolean;

  dueDate?: string;

  createdAt: string;

};

type Recommendation = {
  _id: string;
  type: string;
  priority: "Low" | "Medium" | "High";
  title: string;
  message: string;
  status?: "Pending" | "Saved" | "Completed";
  completedAt?: string | null;
};

type DailyAction = {
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  completed: boolean;
};

type DailyActionPlan = {
  date: string;
  message: string;
  actions: DailyAction[];
  basedOn?: {
    wellbeingScore: number;
    wellbeingState: string;
    checkInDate: string;
  };
};

type RecommendationAnalytics = {
  totalRecommendations: number;
  completedTotal: number;
  savedCount: number;
  pendingCount: number;
  completedLast7Days: number;
  completedPrevious7Days: number;
  completionChangePercent: number | null;
  currentPeriodStart: string;
  previousPeriodStart: string;
  periodEnd: string;
};


type NewTask = {

  title: string;

  priority: "Low" | "Medium" | "High";

  dueDate: string;

};

type ReminderSettings = {
  enabled: boolean;
  reminderTime: string;
};

type ChartData = {

  date: string;

  wellbeing: number;

  stress: number;

  energy: number;

  workload: number;

};

const API_URL = "http://localhost:5000";

function DashboardPage() {

  const navigate = useNavigate();

  const [latestCheckIn, setLatestCheckIn] =

    useState<CheckIn | null>(null);

  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);

  const [burnoutHistoryRange, setBurnoutHistoryRange] = useState<"7" | "30">("7");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [dailyActionPlan, setDailyActionPlan] =
  useState<DailyActionPlan | null>(null);

  const [completedDailyActions, setCompletedDailyActions] =
  useState<string[]>([]);
  const [recommendationAnalytics, setRecommendationAnalytics] =
  useState<RecommendationAnalytics | null>(null);

  const [dailyActionAnalytics, setDailyActionAnalytics] =
  useState<any>(null);

  const [reminderSettings, setReminderSettings] =
  useState<ReminderSettings>({
    enabled: false,
    reminderTime: "09:00",
  });

const [savingReminder, setSavingReminder] = useState(false);
const hasCheckedInToday = checkIns.some(
  (checkIn) =>
    new Date(checkIn.createdAt).toDateString() ===
    new Date().toDateString()
);
const [reminderDue, setReminderDue] = useState(false);

const [notificationPermission, setNotificationPermission] =
  useState<NotificationPermission>(
    "Notification" in window
      ? Notification.permission
      : "default"
  );


  const [loading, setLoading] = useState(true);

  const [showTaskForm, setShowTaskForm] = useState(false);

  const [creatingTask, setCreatingTask] = useState(false);

  const [pdfDateRange, setPdfDateRange] = useState("all");

  const [sendingEmail, setSendingEmail] = useState(false);

  const [showEmailPreview, setShowEmailPreview] = useState(false);

  const [newTask, setNewTask] = useState<NewTask>({

    title: "",

    priority: "Medium",

    dueDate: "",

  });

  const token = localStorage.getItem("token");

  const user = JSON.parse(

    localStorage.getItem("user") || "{}"

  );

  useEffect(() => {

    if (!token) {

      navigate("/login");

      return;

    }

    fetchDashboardData();

  }, [token, navigate]);

  useEffect(() => {
  const checkReminder = () => {
    const now = new Date();

    const hasCheckedInToday = checkIns.some(
      (checkIn) =>
        new Date(checkIn.createdAt).toDateString() ===
        now.toDateString()
    );

    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const isDue =
      reminderSettings.enabled &&
      !hasCheckedInToday &&
      currentTime >= reminderSettings.reminderTime;

    setReminderDue(isDue);

    if (
      isDue &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      const notificationKey = `wellbeing-reminder-${now.toDateString()}`;

      if (localStorage.getItem(notificationKey) !== "sent") {
        new Notification("Daily wellbeing check-in", {
          body: "You haven't completed today's wellbeing check-in yet.",
        });

        localStorage.setItem(notificationKey, "sent");
      }
    }
  };

  checkReminder();

  const interval = window.setInterval(checkReminder, 60000);

  return () => window.clearInterval(interval);
}, [
  reminderSettings.enabled,
  reminderSettings.reminderTime,
  checkIns,
]);

const fetchDashboardData = async () => {
  try {
    setLoading(true);

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const [checkInResponse, taskResponse] =
      await Promise.all([
        axios.get(`${API_URL}/api/checkins`, config),
        axios.get(`${API_URL}/api/tasks`, config),
      ]);

    if (checkInResponse.data.success) {
      const data = checkInResponse.data.checkIns || [];

      setCheckIns(data);

      setLatestCheckIn(
        data.length > 0 ? data[0] : null
      );
    }

    if (taskResponse.data.success) {
      setTasks(taskResponse.data.tasks || []);
    }

    try {
      const reminderResponse = await axios.get(
        `${API_URL}/api/reminders`,
        config
      );

      if (reminderResponse.data.success) {
        setReminderSettings({
          enabled: reminderResponse.data.reminderSettings.enabled,
          reminderTime: reminderResponse.data.reminderSettings.reminderTime,
        });
      }
    } catch (error) {
      console.error("Reminder settings fetch error:", error);
    }

    // Fetch personalized recommendations
    try {
      const recommendationResponse = await axios.get(
        `${API_URL}/api/recommendations`,
        config
      );

      setRecommendations(
        recommendationResponse.data.recommendations || []
      );
    } catch (error) {
      console.error("Recommendation fetch error:", error);
      setRecommendations([]);
    }

    // Fetch weekly recommendation analytics
    try {
      const analyticsResponse = await axios.get(
        `${API_URL}/api/recommendation-analytics`,
        config
      );

      setRecommendationAnalytics(
        analyticsResponse.data.analytics || null
      );
    } catch (analyticsError) {
      console.error(
        "Recommendation analytics error:",
        analyticsError
      );

      setRecommendationAnalytics(null);
    }

    // Fetch personalized daily action plan
    try {
      const actionPlanResponse = await axios.get(
        `${API_URL}/api/daily-action-plan`,
        config
      );

      setDailyActionPlan(
        actionPlanResponse.data.plan || null
      );
      setCompletedDailyActions(
        actionPlanResponse.data.plan?.completedActions || []
      );
    } catch (actionPlanError) {
      console.error(
        "Daily action plan fetch error:",
        actionPlanError
      );

      setDailyActionPlan(null);
    }

    const dailyActionAnalyticsResponse = await axios.get(
      `${API_URL}/api/daily-action-plan/analytics`,
      config
    );

    setDailyActionAnalytics(
      dailyActionAnalyticsResponse.data.analytics
    );

  } catch (error) {
    console.error(
      "Dashboard data error:",
      error
    );
  } finally {
    setLoading(false);
  }
};

const saveReminderSettings = async () => {
  try {
    setSavingReminder(true);

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const response = await axios.put(
      `${API_URL}/api/reminders`,
      reminderSettings,
      config
    );

    if (response.data.success) {
      setReminderSettings({
        enabled: response.data.reminderSettings.enabled,
        reminderTime: response.data.reminderSettings.reminderTime,
      });

      alert("Reminder settings saved successfully!");
    }
  } catch (error) {
    console.error("Save reminder settings error:", error);
    alert("Unable to save reminder settings. Please try again.");
  } finally {
    setSavingReminder(false);
  }
};

const enableBrowserNotifications = async () => {
  if (!("Notification" in window)) {
    alert("Your browser does not support notifications.");
    return;
  }

  const permission = await Notification.requestPermission();

  setNotificationPermission(permission);

  if (permission === "granted") {
    alert("Browser notifications enabled successfully!");
  } else {
    alert("Notification permission was not granted.");
  }
};

const markAlertAsReviewed = async (checkInId: string) => {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const response = await axios.patch(
      `${API_URL}/api/checkins/${checkInId}/review`,
      {},
      config
    );

    if (response.data.success) {
      const updatedCheckIn = response.data.checkIn;

      setCheckIns((previousCheckIns) =>
        previousCheckIns.map((checkIn) =>
          checkIn._id === checkInId
            ? updatedCheckIn
            : checkIn
        )
      );

      setLatestCheckIn((previousCheckIn) =>
        previousCheckIn?._id === checkInId
          ? updatedCheckIn
          : previousCheckIn
      );
    }
  } catch (error) {
    console.error("Mark alert as reviewed error:", error);
    alert("Unable to update alert status. Please try again.");
  }
};


const toggleDailyAction = async (title: string) => {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const completed = !completedDailyActions.includes(title);

    const response = await axios.patch(
      `${API_URL}/api/daily-action-plan/completion`,
      {
        title,
        completed,
      },
      config
    );

    if (response.data.success) {
      setCompletedDailyActions(
        response.data.completedActions || []
      );
    }
  } catch (error) {
    console.error(
      "Daily action completion error:",
      error
    );

    alert("Unable to update action status. Please try again.");
  }
};



const downloadWellbeingReport = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/api/wellbeing-report`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    // Generate filename using logged-in user's name
    const userName = user?.name || "User";
    const safeUserName = userName
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    link.href = url;
    link.setAttribute(
      "download",
      `${safeUserName}_Wellbeing_Report.csv`
    );

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Report download error:", error);
    alert("Unable to download your wellbeing report.");
  }
};


const downloadWellbeingPdf = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/api/wellbeing-pdf?range=${pdfDateRange}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], {
      type: "application/pdf",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    const userName = user?.name || "User";
    const safeUserName = userName
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    link.href = url;
    link.setAttribute(
      "download",
      `${safeUserName}_Wellbeing_Report.pdf`
    );

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("PDF download error:", error);
    alert("Unable to download your PDF wellbeing report.");
  }
};

  const sendEmailReport = async () => {
  try {
    setSendingEmail(true);

    const pdfResponse = await axios.get(
      `${API_URL}/api/wellbeing-pdf?range=${pdfDateRange}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      }
    );

    const emailResponse = await axios.post(
      `${API_URL}/api/email-report?range=${pdfDateRange}`,
      pdfResponse.data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/pdf",
        },
      }
    );

    alert(emailResponse.data.message);
  } catch (error) {
    console.error("Email report error:", error);
    alert("Unable to send your PDF report. Please try again.");
  } finally {
    setSendingEmail(false);
  }
};

  const handleCreateTask = async (

    e: React.FormEvent

  ) => {

    e.preventDefault();

    if (!newTask.title.trim()) {

      return;

    }

    try {

      setCreatingTask(true);

      const response = await axios.post(

        `${API_URL}/api/tasks`,

        {

          title: newTask.title.trim(),

          priority: newTask.priority,

          dueDate:

            newTask.dueDate || undefined,

        },

        {

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      if (response.data.success) {

        setTasks((previousTasks) => [

          response.data.task,

          ...previousTasks,

        ]);

        setNewTask({

          title: "",

          priority: "Medium",

          dueDate: "",

        });

        setShowTaskForm(false);

      }

    } catch (error) {

      console.error(

        "Create task error:",

        error

      );

      alert("Unable to create task");

    } finally {

      setCreatingTask(false);

    }

  };

  const handleToggleTask = async (

    task: Task

  ) => {

    try {

      const response = await axios.put(

        `${API_URL}/api/tasks/${task._id}`,

        {

          completed: !task.completed,

        },

        {

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      if (response.data.success) {

        setTasks((previousTasks) =>

          previousTasks.map((item) =>

            item._id === task._id

              ? response.data.task

              : item

          )

        );

      }

    } catch (error) {

      console.error(

        "Update task error:",

        error

      );

      alert("Unable to update task");

    }

  };

  const completedTasks = tasks.filter(

    (task) => task.completed

  ).length;

  const totalTasks = tasks.length;

  const taskProgress =

    totalTasks > 0

      ? Math.round(

          (completedTasks / totalTasks) * 100

        )

      : 0;


  const totalRecommendations = recommendations.length;

  const completedRecommendations = recommendations.filter(
    (recommendation) => recommendation.status === "Completed"
  ).length;

  const savedRecommendations = recommendations.filter(
    (recommendation) => recommendation.status === "Saved"
  ).length;

  const pendingRecommendations = recommendations.filter(
    (recommendation) =>
      !recommendation.status || recommendation.status === "Pending"
  ).length;

  const recommendationProgress =
    totalRecommendations > 0
      ? Math.round(
          (completedRecommendations / totalRecommendations) * 100
        )
      : 0;

  /*

   * Backend returns check-ins newest first.

   * Reverse them so charts display

   * oldest -> newest.

   */

  const chartData: ChartData[] = [

    ...checkIns,

  ]

    .reverse()

    .map((checkIn) => ({

      date: new Date(

        checkIn.createdAt

      ).toLocaleDateString("en-IN", {

        day: "2-digit",

        month: "short",

      }),

      wellbeing: checkIn.wellbeingScore,

      stress: checkIn.stressLevel,

      energy: checkIn.energyLevel,

      workload: checkIn.workload,

    }));

  
  const weeklyWellbeingData = (() => {
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);

      return {
        date,
        label: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        scores: [] as number[],
        stress: [] as number[],
        energy: [] as number[],
      };
    });

    checkIns.forEach((checkIn) => {
      const checkInDate = new Date(checkIn.createdAt);
      checkInDate.setHours(0, 0, 0, 0);

      const day = days.find(
        (item) => item.date.getTime() === checkInDate.getTime()
      );

      if (day) {
        day.scores.push(checkIn.wellbeingScore);
        day.stress.push(checkIn.stressLevel);
        day.energy.push(checkIn.energyLevel);
      }
    });

    return days.map((day) => ({
      date: day.label,
      wellbeing:
        day.scores.length > 0
          ? Math.round(
              day.scores.reduce((sum, score) => sum + score, 0) /
                day.scores.length
            )
          : null,
      stress:
        day.stress.length > 0
          ? Number(
              (
                day.stress.reduce((sum, value) => sum + value, 0) /
                day.stress.length
              ).toFixed(1)
            )
          : null,
      energy:
        day.energy.length > 0
          ? Number(
              (
                day.energy.reduce((sum, value) => sum + value, 0) /
                day.energy.length
              ).toFixed(1)
            )
          : null,
    }));
  })();


  const averageWellbeing =

    checkIns.length > 0

      ? Math.round(

          checkIns.reduce(

            (sum, item) =>

              sum + item.wellbeingScore,

            0

          ) / checkIns.length

        )

      : 0;

  const averageStress =

    checkIns.length > 0

      ? (

          checkIns.reduce(

            (sum, item) =>

              sum + item.stressLevel,

            0

          ) / checkIns.length

        ).toFixed(1)

      : "0";

  const averageEnergy =

    checkIns.length > 0

      ? (

          checkIns.reduce(

            (sum, item) =>

              sum + item.energyLevel,

            0

          ) / checkIns.length

        ).toFixed(1)

      : "0";

  const getPriorityStyle = (

    priority: Task["priority"]

  ) => {

    if (priority === "High") {

      return "bg-red-500/10 text-red-400 border-red-500/20";

    }

    if (priority === "Medium") {

      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";

    }

    return "bg-green-500/10 text-green-400 border-green-500/20";

  };

  const getRecommendationPriorityStyle = (
    priority: Recommendation["priority"]
  ) => {
    switch (priority) {
      case "High":
        return "border-rose-500/30 bg-rose-500/10 text-rose-300";
      case "Medium":
        return "border-amber-500/30 bg-amber-500/10 text-amber-300";
      default:
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    }
  };

  const getScoreColor = (score: number) => {

    if (score >= 80) {

      return "text-emerald-400";

    }

    if (score >= 60) {

      return "text-yellow-400";

    }

    return "text-red-400";

  };

  const getStateDescription = (

    state: string

  ) => {

    switch (state) {

      case "Balanced":

        return "Your current workload and energy levels look balanced.";

      case "Needs a Break":

        return "Consider taking a short break and giving yourself some recovery time.";

      case "High Workload":

        return "Your workload is currently elevated. Consider prioritizing important tasks.";

      case "Recovery Needed":

        return "Your current signals suggest giving yourself more recovery time.";

      default:

        return "Complete a check-in to receive personalized insights.";

    }

  };

  if (loading) {

    return (

      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">

        <div className="flex items-center gap-3 text-slate-400">

          <Loader2 className="w-5 h-5 animate-spin" />

          Loading your dashboard...

        </div>

      </div>

    );

  }

  const filteredBurnoutHistory = checkIns
  .filter((checkIn) => {
    if (!checkIn.burnoutRisk) return false;

    const checkInDate = new Date(checkIn.createdAt);
    const currentDate = new Date();

    const daysAgo = new Date();
    daysAgo.setDate(currentDate.getDate() - Number(burnoutHistoryRange));

    return checkInDate >= daysAgo && checkInDate <= currentDate;
  })
  .sort(
    (a, b) =>
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
  );

  const highestBurnoutRisk =
    filteredBurnoutHistory.length > 0
      ? filteredBurnoutHistory.reduce((highest, current) =>
          current.burnoutRisk!.riskScore >
          highest.burnoutRisk!.riskScore
            ? current
            : highest
        )
      : null;

  const burnoutRiskTrend = (() => {
    if (filteredBurnoutHistory.length < 2) {
      return "Not enough data";
    }

    const firstScore =
      filteredBurnoutHistory[0].burnoutRisk!.riskScore;

    const lastScore =
      filteredBurnoutHistory[
        filteredBurnoutHistory.length - 1
      ].burnoutRisk!.riskScore;

    if (lastScore - firstScore >= 5) {
      return "Increasing";
    }

    if (firstScore - lastScore >= 5) {
      return "Improving";
    }

    return "Stable";
  })();

  const highBurnoutAlerts = checkIns.filter(
    (checkIn) =>
      checkIn.burnoutRisk?.riskLevel === "High"
  );
  // Burnout Risk Analytics
  const burnoutCheckIns = checkIns.filter(
    (checkIn) => checkIn.burnoutRisk?.riskLevel
  );

  const highRiskCount = burnoutCheckIns.filter(
    (checkIn) => checkIn.burnoutRisk?.riskLevel === "High"
  ).length;

  const moderateRiskCount = burnoutCheckIns.filter(
    (checkIn) => checkIn.burnoutRisk?.riskLevel === "Moderate"
  ).length;

  const lowRiskCount = burnoutCheckIns.filter(
    (checkIn) => checkIn.burnoutRisk?.riskLevel === "Low"
  ).length;

  const highRiskPercentage =
    burnoutCheckIns.length > 0
      ? Math.round((highRiskCount / burnoutCheckIns.length) * 100)
      : 0;

  const burnoutFactorCounts: Record<string, number> = {};

  burnoutCheckIns.forEach((checkIn) => {
    checkIn.burnoutRisk?.contributingFactors.forEach((factor) => {
      burnoutFactorCounts[factor] =
        (burnoutFactorCounts[factor] || 0) + 1;
    });
  });

  const topBurnoutFactors = Object.entries(burnoutFactorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const burnoutRiskDistribution = [
    {
      name: "Low Risk",
      value: lowRiskCount,
      fill: "#10b981",
    },
    {
      name: "Moderate Risk",
      value: moderateRiskCount,
      fill: "#f59e0b",
    },
    {
      name: "High Risk",
      value: highRiskCount,
      fill: "#ef4444",
    },
  ];

  // Weekly Burnout Risk Trends
  const currentDate = new Date();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(currentDate.getDate() - 7);

  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(currentDate.getDate() - 14);

  const currentWeekBurnout = burnoutCheckIns.filter((checkIn) => {
    const date = new Date(checkIn.createdAt);
    return date >= sevenDaysAgo && date <= currentDate;
  });

  const previousWeekBurnout = burnoutCheckIns.filter((checkIn) => {
    const date = new Date(checkIn.createdAt);
    return date >= fourteenDaysAgo && date < sevenDaysAgo;
  });

  const currentWeekAverageRisk =
    currentWeekBurnout.length > 0
      ? Math.round(
          currentWeekBurnout.reduce(
            (total, checkIn) =>
              total + (checkIn.burnoutRisk?.riskScore || 0),
            0
          ) / currentWeekBurnout.length
        )
      : 0;

  const previousWeekAverageRisk =
    previousWeekBurnout.length > 0
      ? Math.round(
          previousWeekBurnout.reduce(
            (total, checkIn) =>
              total + (checkIn.burnoutRisk?.riskScore || 0),
            0
          ) / previousWeekBurnout.length
        )
      : 0;

  const weeklyRiskDifference =
    currentWeekAverageRisk - previousWeekAverageRisk;

  const weeklyRiskTrend =
    currentWeekBurnout.length === 0 ||
    previousWeekBurnout.length === 0
      ? "Not enough data"
      : weeklyRiskDifference >= 5
        ? "Increasing"
        : weeklyRiskDifference <= -5
          ? "Decreasing"
          : "Stable";

  const weeklyBurnoutChartData = [
    {
      period: "Previous 7 Days",
      averageRisk: previousWeekAverageRisk,
    },
    {
      period: "Last 7 Days",
      averageRisk: currentWeekAverageRisk,
    },
  ];

  return (

    <div className="min-h-screen bg-slate-950 text-white">

      {/* Header */}

      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">

        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

          <div>

            <div className="flex items-center gap-2">

              <Sparkles className="w-5 h-5 text-cyan-400" />

              <span className="text-sm font-medium text-cyan-400">

                WELLBEING AT WORK

              </span>

            </div>

            <h1 className="text-xl font-semibold mt-1">

              Your personal dashboard

            </h1>

          </div>

          <div className="flex items-center gap-4">

            <span className="text-sm text-slate-400">

              Hi, {user?.name || "User"}

            </span>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/recommendation-history")}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 font-medium hover:bg-slate-800 transition"
              >
                Recommendation History
              </button>
              <button
                onClick={() => navigate("/email-history")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition"
              >
                <History className="w-4 h-4" />
                Email History
              </button>

              <button
                onClick={downloadWellbeingReport}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition"
              >
                <Download className="w-4 h-4" />
                Download Report
              </button>

              <div className="flex items-center gap-3">
                <select
                  value={pdfDateRange}
                  onChange={(e) => setPdfDateRange(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-gray-800"
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                  <option value="all">All Time</option>
                </select>

                <button
                  onClick={downloadWellbeingPdf}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>

                <button
                  onClick={() => setShowEmailPreview(true)}
                  disabled={sendingEmail}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium transition"
                >
                  <Download className="w-4 h-4" />
                  {sendingEmail ? "Sending..." : "Email Report"}
                </button>
                {showEmailPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl">

                    <h2 className="text-xl font-bold text-white mb-2">
                      Preview Email Report
                    </h2>

                    <p className="text-slate-400 text-sm mb-6">
                      Review the report details before sending.
                    </p>

                    <div className="space-y-4 mb-6">

                      <div>
                        <p className="text-sm text-slate-400">Recipient</p>
                        <p className="text-white font-medium">
                          {user?.email || "Your registered email"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-slate-400">Report Period</p>
                        <p className="text-white font-medium">
                          {pdfDateRange === "7"
                            ? "Last 7 Days"
                            : pdfDateRange === "30"
                            ? "Last 30 Days"
                            : pdfDateRange === "90"
                            ? "Last 90 Days"
                            : "All Time"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-slate-400">Attachment</p>
                        <p className="text-white font-medium">
                          Wellbeing_Report.pdf
                        </p>
                      </div>

                    </div>

                    <div className="flex justify-end gap-3">

                      <button
                        onClick={() => setShowEmailPreview(false)}
                        className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white"
                      >
                        Cancel
                      </button>

                      <button
                        onClick={async () => {
                          setShowEmailPreview(false);
                          await sendEmailReport();
                        }}
                        disabled={sendingEmail}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white"
                      >
                        Confirm & Send
                      </button>

                    </div>
                  </div>
                </div>
              )}
              </div>

              <button
                onClick={() => navigate("/check-in")}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-medium hover:bg-cyan-400 transition"
              >
                New check-in
              </button>
            </div>

          </div>

        </div>

      </header>

      {/* Main */}

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Welcome */}

        <section className="mb-8">

          <p className="text-sm text-slate-500 mb-2">

            PERSONAL WELLBEING SPACE

          </p>

          <h2 className="text-3xl font-semibold tracking-tight">

            Work better. Feel better.

          </h2>

          <p className="text-slate-400 mt-2 max-w-2xl">

            Use your daily signals to understand

            your workload, energy and wellbeing

            patterns.

          </p>

        </section>

        {/* Top cards */}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

          {/* Wellbeing Score */}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="flex items-center justify-between mb-5">

              <div>

                <p className="text-sm text-slate-400">

                  Wellbeing score

                </p>

                <p className="text-xs text-slate-600 mt-1">

                  Based on your latest check-in

                </p>

              </div>

              <Activity className="w-5 h-5 text-cyan-400" />

            </div>

            {latestCheckIn ? (

              <>

                <div className="flex items-end gap-2">

                  <span

                    className={`text-5xl font-semibold ${getScoreColor(

                      latestCheckIn.wellbeingScore

                    )}`}

                  >

                    {latestCheckIn.wellbeingScore}

                  </span>

                  <span className="text-slate-500 mb-2">

                    / 100

                  </span>

                </div>

                <p className="text-sm text-slate-400 mt-3">

                  {latestCheckIn.wellbeingState}

                </p>

              </>

            ) : (

              <>

                <p className="text-slate-500">

                  No check-in yet

                </p>

                <button

                  onClick={() =>

                    navigate("/check-in")

                  }

                  className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"

                >

                  Complete your first check-in →

                </button>

              </>

            )}

          </div>

          {/* Burnout Risk */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm text-slate-400">
                  Burnout risk screening
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Based on your latest check-in
                </p>
              </div>
              <Activity className="w-5 h-5 text-purple-400" />
            </div>

            {latestCheckIn ? (
              latestCheckIn.burnoutRisk ? (
                <>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-semibold text-white">
                      {latestCheckIn.burnoutRisk.riskScore}
                    </span>
                    <span className="text-slate-500 mb-2">
                      / 100
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 mt-4 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        latestCheckIn.burnoutRisk.riskLevel === "High"
                          ? "bg-red-500"
                          : latestCheckIn.burnoutRisk.riskLevel === "Moderate"
                          ? "bg-yellow-500"
                          : "bg-green-500"
                      }`}
                      style={{
                        width: `${latestCheckIn.burnoutRisk.riskScore}%`,
                      }}
                    />
                  </div>

                  <div
                    className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold mt-3 ${
                      latestCheckIn.burnoutRisk.riskLevel === "High"
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : latestCheckIn.burnoutRisk.riskLevel === "Moderate"
                        ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                        : "bg-green-500/10 text-green-400 border border-green-500/20"
                    }`}
                  >
                    {latestCheckIn.burnoutRisk.riskLevel} Risk
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-medium text-slate-400 mb-2">
                      Contributing factors
                    </p>

                    {latestCheckIn.burnoutRisk.contributingFactors.length > 0 ? (
                      <ul className="space-y-1">
                        {latestCheckIn.burnoutRisk.contributingFactors.map(
                          (factor, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-sm text-slate-300 rounded-lg bg-slate-800/50 px-3 py-2"
                            >
                              <span className="text-purple-400 mt-0.5">•</span>
                              <span>{factor}</span>
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No significant factors identified
                      </p>
                    )}
                  </div>

                  <div className="mt-4 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="w-4 h-4 text-purple-400" />
                      <p className="text-xs font-semibold text-purple-300">
                        Personalized Recommendation
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-200">
                      {latestCheckIn.burnoutRisk.recommendation}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Risk screening is unavailable for this check-in.
                </p>
              )
            ) : (
              <>
                <p className="text-slate-500">
                  No check-in yet
                </p>
                <button
                  onClick={() => navigate("/check-in")}
                  className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"
                >
                  Complete your first check-in →
                </button>
              </>
            )}

            <p className="text-xs text-slate-600 mt-4">
              Screening prototype for wellbeing awareness, not a medical diagnosis.
            </p>
          </div>

          {/* Tasks */}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="flex items-center justify-between mb-5">

              <div>

                <p className="text-sm text-slate-400">

                  Tasks

                </p>

                <p className="text-xs text-slate-600 mt-1">

                  Your current workload

                </p>

              </div>

              <ListTodo className="w-5 h-5 text-violet-400" />

            </div>

            <div className="flex items-end gap-2">

              <span className="text-4xl font-semibold">

                {completedTasks}

              </span>

              <span className="text-slate-500 mb-1">

                / {totalTasks} completed

              </span>

            </div>

            <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">

              <div

                className="h-full bg-violet-500 rounded-full transition-all"

                style={{

                  width: `${taskProgress}%`,

                }}

              />

            </div>

            <p className="text-xs text-slate-500 mt-2">

              {taskProgress}% complete

            </p>

          </div>

          {/* Workload */}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="flex items-center justify-between mb-5">

              <div>

                <p className="text-sm text-slate-400">

                  Current workload

                </p>

                <p className="text-xs text-slate-600 mt-1">

                  From your latest check-in

                </p>

              </div>

              <TrendingUp className="w-5 h-5 text-orange-400" />

            </div>

            {latestCheckIn ? (

              <>

                <div className="flex items-end gap-2">

                  <span className="text-4xl font-semibold">

                    {latestCheckIn.workload}

                  </span>

                  <span className="text-slate-500 mb-1">

                    / 10

                  </span>

                </div>

                <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">

                  <div

                    className="h-full bg-orange-400 rounded-full"

                    style={{

                      width: `${

                        latestCheckIn.workload *

                        10

                      }%`,

                    }}

                  />

                </div>

              </>

            ) : (

              <p className="text-slate-500">

                No workload data yet

              </p>

            )}

          </div>

        </section>

        {/* Recommendation Progress */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <Target className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Recommendation progress</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Track the actions from your latest check-in
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/recommendation-history")}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 sm:self-auto"
            >
              View history <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-500">Total</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {totalRecommendations}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="text-sm text-slate-500">Completed</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-400">
                {completedRecommendations}
              </p>
            </div>
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <p className="text-sm text-slate-500">Saved for later</p>
              <p className="mt-2 text-2xl font-semibold text-cyan-400">
                {savedRecommendations}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-500">Pending</p>
              <p className="mt-2 text-2xl font-semibold text-slate-200">
                {pendingRecommendations}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-300">
                Completion rate
              </span>
              <span className="text-sm font-semibold text-emerald-400">
                {recommendationProgress}%
              </span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-label="Recommendation completion rate"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={recommendationProgress}
            >
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${recommendationProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {totalRecommendations === 0
                ? "Complete a check-in to start tracking your recommendations."
                : `${completedRecommendations} of ${totalRecommendations} recommendations completed for your latest check-in.`}
            </p>
          </div>
        </section>

        
        {/* Weekly Recommendation Report */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
              <BarChart3 className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                Weekly Recommendation Report
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Compare completed wellbeing actions across two 7-day periods.
              </p>
            </div>
          </div>

          {recommendationAnalytics ? (
            <>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">Completed this week</p>
                  <p className="mt-2 text-3xl font-semibold text-emerald-400">
                    {recommendationAnalytics.completedLast7Days}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Last 7 days
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">Previous week</p>
                  <p className="mt-2 text-3xl font-semibold text-cyan-400">
                    {recommendationAnalytics.completedPrevious7Days}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Previous 7 days
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">Weekly change</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {recommendationAnalytics.completionChangePercent === null
                      ? "—"
                      : `${recommendationAnalytics.completionChangePercent > 0 ? "+" : ""}${recommendationAnalytics.completionChangePercent}%`}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Compared with the previous week
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">All completed</p>
                  <p className="mt-2 text-3xl font-semibold text-violet-400">
                    {recommendationAnalytics.completedTotal}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Across all recorded check-ins
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
                <h4 className="mb-4 font-medium">Recommendation status overview</h4>

                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Completed</span>
                  <span className="text-emerald-400">
                    {recommendationAnalytics.completedTotal}
                  </span>
                </div>

                <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${
                        recommendationAnalytics.totalRecommendations > 0
                          ? (recommendationAnalytics.completedTotal /
                              recommendationAnalytics.totalRecommendations) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-slate-900 p-3">
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="mt-1 text-xl font-semibold">
                      {recommendationAnalytics.totalRecommendations}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-900 p-3">
                    <p className="text-xs text-slate-500">Saved for later</p>
                    <p className="mt-1 text-xl font-semibold text-cyan-400">
                      {recommendationAnalytics.savedCount}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-900 p-3">
                    <p className="text-xs text-slate-500">Pending</p>
                    <p className="mt-1 text-xl font-semibold text-amber-400">
                      {recommendationAnalytics.pendingCount}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate("/recommendation-history")}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
                >
                  View recommendation history
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                Weekly analytics are currently unavailable.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Check that the recommendation analytics API is running.
              </p>
            </div>
          )}
        </section>

        
        {/* Weekly Wellbeing Trend Chart */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
              <TrendingUp className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                Weekly Wellbeing Trends
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Daily averages from your check-ins over the last seven days.
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h4 className="mb-3 text-sm font-medium text-slate-300">
              Wellbeing score
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyWellbeingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="date"
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      color: "#ffffff",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="wellbeing"
                    name="Wellbeing"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-medium text-slate-300">
              Stress and energy
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyWellbeingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="date"
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 10]}
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      color: "#ffffff",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="stress"
                    name="Stress"
                    stroke="#f87171"
                    strokeWidth={2}
                    connectNulls={false}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    name="Energy"
                    stroke="#34d399"
                    strokeWidth={2}
                    connectNulls={false}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {weeklyWellbeingData.every((day) => day.wellbeing === null) && (
            <p className="mt-4 text-sm text-slate-500">
              No check-ins were recorded in the last seven days. Complete a
              check-in to begin building your weekly trends.
            </p>
          )}
        </section>

        {/* High Burnout Risk Alert */}
        {latestCheckIn?.burnoutRisk?.riskLevel === "High" && (
          <section className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/5 p-6">

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                <span className="text-xl">⚠️</span>
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-red-400">
                  High Burnout Risk Alert
                </h3>

                <p className="mt-1 text-sm text-slate-300">
                  Your latest wellbeing screening indicates a high risk score of{" "}
                  <strong>
                    {latestCheckIn.burnoutRisk.riskScore}/100
                  </strong>.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-slate-300">
                Contributing factors
              </p>

              <ul className="space-y-2">
                {latestCheckIn.burnoutRisk.contributingFactors.map(
                  (factor, index) => (
                    <li
                      key={index}
                      className="rounded-lg bg-red-500/5 px-3 py-2 text-sm text-slate-300"
                    >
                      • {factor}
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="mt-4 rounded-xl bg-slate-800/70 p-4">
              <p className="mb-1 text-sm font-semibold text-red-300">
                Recommended action
              </p>

              <p className="text-sm text-slate-200">
                {latestCheckIn.burnoutRisk.recommendation}
              </p>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              This screening is for wellbeing awareness and is not a medical diagnosis.
            </p>

          </section>
        )}

        {/* Burnout Alert History */}
            <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
                  <span className="text-xl">⚠️</span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Burnout Alert History
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Previous high-risk screening results
                  </p>
                </div>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-sm text-slate-400">
                    Total High Risk Alerts
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-red-400">
                    {highBurnoutAlerts.length}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-sm text-slate-400">
                    New Alerts
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-amber-400">
                    {highBurnoutAlerts.filter(
                      (checkIn) =>
                        checkIn.burnoutRisk?.reviewStatus !== "Reviewed"
                    ).length}
                  </p>
                </div>
              </div>

              {highBurnoutAlerts.length > 0 ? (
                <div className="space-y-3">
                  {highBurnoutAlerts.map((checkIn) => (
                    <div
                      key={checkIn._id}
                      className="rounded-xl border border-red-500/20 bg-red-500/5 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm text-slate-400">
                          {new Date(checkIn.createdAt).toLocaleString("en-IN")}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
                            High Risk
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              checkIn.burnoutRisk?.reviewStatus === "Reviewed"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {checkIn.burnoutRisk?.reviewStatus || "New"}
                          </span>
                        </div>
                      </div>

                      <p className="mt-3 text-2xl font-semibold text-red-400">
                        {checkIn.burnoutRisk?.riskScore}/100
                      </p>

                      <p className="mt-3 text-xs font-medium text-slate-400">
                        Contributing factors
                      </p>

                      <ul className="mt-2 space-y-1">
                        {checkIn.burnoutRisk?.contributingFactors.map(
                          (factor, index) => (
                            <li
                              key={index}
                              className="text-sm text-slate-300"
                            >
                              • {factor}
                            </li>
                          )
                        )}
                      </ul>

                      {checkIn.burnoutRisk?.reviewStatus === "Reviewed" ? (
                        <p className="mt-4 text-xs text-emerald-400">
                          ✓ Reviewed on{" "}
                          {checkIn.burnoutRisk.reviewedAt
                            ? new Date(
                                checkIn.burnoutRisk.reviewedAt
                              ).toLocaleString("en-IN")
                            : "Previously reviewed"}
                        </p>
                      ) : (
                        <button
                          onClick={() => markAlertAsReviewed(checkIn._id)}
                          className="mt-4 rounded-lg bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/20"
                        >
                          Mark as Reviewed
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-slate-500">
                  No high-risk alerts recorded yet.
                </p>
              )}

            </section>
        
        {/* Burnout Risk Insights & Analytics */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

          <div className="mb-6">
            <h3 className="text-lg font-semibold">
              Burnout Risk Insights & Analytics
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Overview of recorded burnout risk screening results
            </p>
          </div>

          {/* Analytics Cards */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">Total Screenings</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {burnoutCheckIns.length}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">High Risk</p>
              <p className="mt-2 text-3xl font-semibold text-red-400">
                {highRiskCount}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">Moderate Risk</p>
              <p className="mt-2 text-3xl font-semibold text-amber-400">
                {moderateRiskCount}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">High Risk Percentage</p>
              <p className="mt-2 text-3xl font-semibold text-red-400">
                {highRiskPercentage}%
              </p>
            </div>

          </div>

          {/* Risk Distribution and Contributing Factors */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
              <h4 className="mb-4 font-semibold text-slate-200">
                Risk Level Distribution
              </h4>

              {burnoutCheckIns.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={burnoutRiskDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {burnoutRiskDistribution.map((entry, index) => (
                        <Cell
                          key={`risk-${index}`}
                          fill={entry.fill}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-sm text-slate-500">
                  No screening data available yet.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
              <h4 className="mb-4 font-semibold text-slate-200">
                Top Contributing Factors
              </h4>

              {topBurnoutFactors.length > 0 ? (
                <div className="space-y-4">
                  {topBurnoutFactors.map(([factor, count]) => (
                    <div key={factor}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm text-slate-300">
                          {factor}
                        </span>

                        <span className="text-sm font-semibold text-cyan-400">
                          {count}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                        <div
                          className="h-full rounded-full bg-cyan-500"
                          style={{
                            width: `${
                              (count / (topBurnoutFactors[0][1] || 1)) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-slate-500">
                  No contributing factors available yet.
                </p>
              )}
            </div>

          </div>

          <p className="mt-5 text-xs text-slate-500">
            These statistics summarize recorded screening results. They are
            awareness indicators, not a medical diagnosis or validated
            prediction of burnout.
          </p>

        </section>

        {/* Weekly Burnout Risk Trends */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

          <div className="mb-6">
            <h3 className="text-lg font-semibold">
              Weekly Burnout Risk Trends
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Comparison of average screening scores across two weeks
            </p>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">
                Previous 7 Days Average
              </p>
              <p className="mt-2 text-3xl font-semibold text-slate-300">
                {previousWeekBurnout.length > 0
                  ? `${previousWeekAverageRisk}/100`
                  : "N/A"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">
                Last 7 Days Average
              </p>
              <p className="mt-2 text-3xl font-semibold text-cyan-400">
                {currentWeekBurnout.length > 0
                  ? `${currentWeekAverageRisk}/100`
                  : "N/A"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <p className="text-sm text-slate-400">
                Risk Trend
              </p>

              <p className={`mt-2 text-xl font-semibold ${
                weeklyRiskTrend === "Increasing"
                  ? "text-red-400"
                  : weeklyRiskTrend === "Decreasing"
                    ? "text-emerald-400"
                    : weeklyRiskTrend === "Stable"
                      ? "text-amber-400"
                      : "text-slate-400"
              }`}>
                {weeklyRiskTrend}
              </p>

              {weeklyRiskTrend !== "Not enough data" && (
                <p className="mt-1 text-xs text-slate-400">
                  Change: {weeklyRiskDifference > 0 ? "+" : ""}
                  {weeklyRiskDifference} points
                </p>
              )}
            </div>

          </div>

          {currentWeekBurnout.length > 0 &&
          previousWeekBurnout.length > 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">

              <h4 className="mb-4 font-semibold text-slate-200">
                Weekly Average Risk Comparison
              </h4>

              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={weeklyBurnoutChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />

                  <XAxis
                    dataKey="period"
                    stroke="#94a3b8"
                  />

                  <YAxis
                    domain={[0, 100]}
                    stroke="#94a3b8"
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="averageRisk"
                    name="Average Risk Score"
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>

            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              More screening data is needed to compare both weeks.
            </p>
          )}

          <p className="mt-5 text-xs text-slate-500">
            Trend comparisons use average screening scores, not validated
            predictions of future burnout risk.
          </p>

        </section>

        {/* Burnout Risk History */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                <TrendingUp className="h-5 w-5 text-purple-400" />
              </div>

              <div>
                <h3 className="text-lg font-semibold">
                  Burnout Risk History
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Track changes in your burnout risk over time.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setBurnoutHistoryRange("7")}
                className={`rounded-lg px-4 py-2 text-sm ${
                  burnoutHistoryRange === "7"
                    ? "bg-purple-500 text-white"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                7 Days
              </button>

              <button
                onClick={() => setBurnoutHistoryRange("30")}
                className={`rounded-lg px-4 py-2 text-sm ${
                  burnoutHistoryRange === "30"
                    ? "bg-purple-500 text-white"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          {filteredBurnoutHistory.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-3">

                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-sm text-slate-400">
                    Highest Risk
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-red-400">
                    {highestBurnoutRisk?.burnoutRisk?.riskScore ?? 0}/100
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-sm text-slate-400">
                    Highest Risk Level
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {highestBurnoutRisk?.burnoutRisk?.riskLevel ?? "N/A"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-sm text-slate-400">
                    Risk Trend
                  </p>
                  <p className={`mt-2 text-2xl font-semibold ${
                    burnoutRiskTrend === "Increasing"
                      ? "text-red-400"
                      : burnoutRiskTrend === "Improving"
                      ? "text-green-400"
                      : "text-yellow-400"
                  }`}>
                    {burnoutRiskTrend}
                  </p>
                </div>

              </div>

              <h4 className="mb-3 text-sm font-medium text-slate-300">
                Burnout Risk Score
              </h4>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={filteredBurnoutHistory.map((checkIn) => ({
                      date: new Date(checkIn.createdAt).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short" }
                      ),
                      riskScore: checkIn.burnoutRisk!.riskScore,
                    }))}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#1e293b"
                    />

                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />

                    <YAxis
                      domain={[0, 100]}
                      stroke="#64748b"
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        color: "#ffffff",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="riskScore"
                      name="Burnout Risk"
                      stroke="#a78bfa"
                      strokeWidth={3}
                      dot={{ r: 5, fill: "#a78bfa" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="py-12 text-center">
              <TrendingUp className="mx-auto mb-3 h-10 w-10 text-slate-600" />

              <p className="text-slate-300">
                No burnout history available
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Complete check-ins with burnout screening enabled to build your risk history.
              </p>
            </div>
          )}

        </section>

        {/* Personalized Daily Action Plan */}
<section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-purple-400" />
        <h2 className="text-xl font-semibold text-white">
          Your Daily Action Plan
        </h2>
      </div>

      <p className="text-sm text-slate-400">
        Small, personalized steps to improve your workday.
      </p>
    </div>

    {dailyActionPlan?.actions?.length ? (
      <div className="text-sm text-slate-300">
        {completedDailyActions.length} / {dailyActionPlan.actions.length} completed
      </div>
    ) : null}
  </div>

  {!dailyActionPlan ? (
    <p className="text-slate-400 text-sm">
      Unable to load your daily action plan. Please refresh the dashboard.
    </p>
  ) : dailyActionPlan.actions.length === 0 ? (
    <div className="bg-slate-800/60 rounded-xl p-5 text-center">
      <p className="text-slate-300">
        {dailyActionPlan.message}
      </p>
    </div>
  ) : (
    <>
      <div className="w-full bg-slate-700 rounded-full h-2 mb-6">
        <div
          className="bg-purple-500 h-2 rounded-full transition-all duration-300"
          style={{
            width: `${
              (completedDailyActions.length /
                dailyActionPlan.actions.length) *
              100
            }%`,
          }}
        />
      </div>

      <div className="space-y-3">
        {dailyActionPlan.actions.map((action, index) => {
          const isCompleted = completedDailyActions.includes(
            action.title
          );

          return (
            <div
              key={`${action.title}-${index}`}
              className={`flex items-start gap-4 p-4 rounded-xl border transition ${
                isCompleted
                  ? "bg-emerald-500/5 border-emerald-500/20"
                  : "bg-slate-800/60 border-slate-700"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleDailyAction(action.title)}
                className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  isCompleted
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "border-slate-500 hover:border-purple-400"
                }`}
                aria-label={
                  isCompleted
                    ? "Mark action as incomplete"
                    : "Mark action as completed"
                }
              >
                {isCompleted && (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3
                    className={`font-medium ${
                      isCompleted
                        ? "text-slate-400 line-through"
                        : "text-white"
                    }`}
                  >
                    {action.title}
                  </h3>

                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      action.priority === "High"
                        ? "bg-red-500/10 text-red-400"
                        : action.priority === "Medium"
                        ? "bg-amber-500/10 text-amber-400"
                        : "bg-emerald-500/10 text-emerald-400"
                    }`}
                  >
                    {action.priority}
                  </span>
                </div>

                <p className="text-sm text-slate-400">
                  {action.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 mt-5">
        Your action plan is generated from your latest wellbeing check-in
        and available recommendations.
      </p>
    </>
  )}
</section>

{/* Daily Action Plan Analytics */}
<section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
  <div className="flex items-center gap-2 mb-2">
    <Clock3 className="w-5 h-5 text-cyan-400" />
    <h2 className="text-xl font-semibold text-white">
      Daily Check-in Reminder
    </h2>
  </div>

  <p className="text-sm text-slate-400 mb-5">
    Set a daily reminder so you don't miss your wellbeing check-in.
  </p>

  {reminderDue && (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-5">
      <p className="text-amber-300 font-medium mb-2">
        Your daily check-in is pending!
      </p>

      <button
        type="button"
        onClick={() => navigate("/check-in")}
        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-sm font-medium"
      >
        Complete Check-in
      </button>
    </div>
  )}

  {hasCheckedInToday && (
    <p className="text-emerald-400 text-sm mb-5">
      Today's wellbeing check-in is completed!
    </p>
  )}

  <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
    <label className="flex items-center gap-3 text-sm text-slate-300">
      <input
        type="checkbox"
        checked={reminderSettings.enabled}
        onChange={(e) =>
          setReminderSettings((prev) => ({
            ...prev,
            enabled: e.target.checked,
          }))
        }
        className="w-4 h-4 accent-cyan-500"
      />
      Enable daily reminder
    </label>

    <div>
      <label className="block text-sm text-slate-400 mb-1">
        Reminder time
      </label>

      <input
        type="time"
        value={reminderSettings.reminderTime}
        disabled={!reminderSettings.enabled}
        onChange={(e) =>
          setReminderSettings((prev) => ({
            ...prev,
            reminderTime: e.target.value,
          }))
        }
        className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white disabled:opacity-50"
      />
    </div>
  </div>

  <div className="flex flex-wrap gap-3">
    <button
      type="button"
      onClick={saveReminderSettings}
      disabled={savingReminder}
      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
    >
      {savingReminder ? "Saving..." : "Save Reminder Settings"}
    </button>

    <button
      type="button"
      onClick={enableBrowserNotifications}
      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium"
    >
      Enable Browser Notifications
    </button>
  </div>

  <p className="text-xs text-slate-500 mt-4">
    Browser notifications work while the website is open and notification
    permission is granted.
  </p>

  <p className="text-xs text-slate-400 mt-2">
    Notification permission: {notificationPermission}
  </p>
</section>

{/* Daily Action Plan Analytics */}
<section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
  <div className="flex items-center gap-2 mb-2">
    <TrendingUp className="w-5 h-5 text-cyan-400" />
    <h2 className="text-xl font-semibold text-white">
      Action Plan Progress Analytics
    </h2>
  </div>

  <p className="text-sm text-slate-400 mb-6">
    Track your daily consistency and action completion over the last 7 days.
  </p>

  {!dailyActionAnalytics ? (
    <p className="text-sm text-slate-400">
      Loading action plan analytics...
    </p>
  ) : (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-800/70 rounded-xl p-4">
          <p className="text-sm text-slate-400 mb-2">
            Completion Rate
          </p>
          <p className="text-2xl font-bold text-cyan-400">
            {dailyActionAnalytics.completionPercentage}%
          </p>
        </div>

        <div className="bg-slate-800/70 rounded-xl p-4">
          <p className="text-sm text-slate-400 mb-2">
            Planned Actions
          </p>
          <p className="text-2xl font-bold text-white">
            {dailyActionAnalytics.totalPlanned}
          </p>
        </div>

        <div className="bg-slate-800/70 rounded-xl p-4">
          <p className="text-sm text-slate-400 mb-2">
            Completed
          </p>
          <p className="text-2xl font-bold text-emerald-400">
            {dailyActionAnalytics.totalCompleted}
          </p>
        </div>

        <div className="bg-slate-800/70 rounded-xl p-4">
          <p className="text-sm text-slate-400 mb-2">
            Pending
          </p>
          <p className="text-2xl font-bold text-amber-400">
            {dailyActionAnalytics.totalPending}
          </p>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-5 mb-5">
        <h3 className="text-white font-medium mb-5">
          7-Day Completion Trend
        </h3>

        <div className="flex items-end justify-between gap-3 h-40">
          {dailyActionAnalytics.dailyStats.map((day: any) => (
            <div
              key={day.date}
              className="flex-1 h-full flex flex-col items-center justify-end gap-2"
            >
              <span className="text-xs text-slate-400">
                {day.percentage}%
              </span>

              <div className="w-full max-w-12 h-28 bg-slate-700 rounded-t-md flex items-end overflow-hidden">
                <div
                  className="w-full bg-cyan-500 rounded-t-md transition-all duration-500"
                  style={{
                    height: `${day.planned > 0 ? day.percentage : 0}%`,
                    minHeight: day.planned > 0 ? "3px" : "0px",
                  }}
                />
              </div>

              <span className="text-xs text-slate-400">
                {new Date(
                  `${day.date}T00:00:00`
                ).toLocaleDateString("en-IN", {
                  weekday: "short",
                })}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-4">
        <p className="text-sm text-slate-400 mb-1">
          Best Performing Day
        </p>

        {dailyActionAnalytics.bestDay ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-white font-medium">
              {new Date(
                `${dailyActionAnalytics.bestDay.date}T00:00:00`
              ).toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "short",
              })}
            </p>

            <span className="text-emerald-400 font-semibold">
              {dailyActionAnalytics.bestDay.percentage}% completed
            </span>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No action plan history available yet.
          </p>
        )}
      </div>
    </>
  )}
</section>


        {/* Wellbeing Insights */}

        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

            <div>

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">

                  <BarChart3 className="w-5 h-5 text-cyan-400" />

                </div>

                <div>

                  <h3 className="text-lg font-semibold">

                    Wellbeing insights

                  </h3>

                  <p className="text-sm text-slate-500 mt-1">

                    Your check-in trends over time

                  </p>

                </div>

              </div>

            </div>

            <div className="text-sm text-slate-500">

              {checkIns.length} check-in

              {checkIns.length !== 1 ? "s" : ""}

            </div>

          </div>

          {checkIns.length >= 2 ? (

            <>

              {/* Summary Cards */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                  <p className="text-xs text-slate-500 mb-2">

                    Average wellbeing

                  </p>

                  <p

                    className={`text-2xl font-semibold ${getScoreColor(

                      averageWellbeing

                    )}`}

                  >

                    {averageWellbeing}

                    <span className="text-sm text-slate-600">

                      /100

                    </span>

                  </p>

                </div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                  <p className="text-xs text-slate-500 mb-2">

                    Average stress

                  </p>

                  <p className="text-2xl font-semibold">

                    {averageStress}

                    <span className="text-sm text-slate-600">

                      /10

                    </span>

                  </p>

                </div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                  <p className="text-xs text-slate-500 mb-2">

                    Average energy

                  </p>

                  <p className="text-2xl font-semibold">

                    {averageEnergy}

                    <span className="text-sm text-slate-600">

                      /10

                    </span>

                  </p>

                </div>

              </div>

              {/* Wellbeing Score Chart */}

              <div className="mb-10">

                <div className="flex items-center justify-between mb-4">

                  <div>

                    <h4 className="text-sm font-medium text-slate-300">

                      Wellbeing score

                    </h4>

                    <p className="text-xs text-slate-600 mt-1">

                      Your wellbeing score over time

                    </p>

                  </div>

                  <span className="text-xs text-cyan-400">

                    0–100

                  </span>

                </div>

                <div className="h-[280px] w-full">

                  <ResponsiveContainer

                    width="100%"

                    height="100%"

                  >

                    <LineChart

                      data={chartData}

                      margin={{

                        top: 10,

                        right: 20,

                        left: 0,

                        bottom: 10,

                      }}

                    >

                      <CartesianGrid

                        strokeDasharray="3 3"

                        stroke="#1e293b"

                      />

                      <XAxis

                        dataKey="date"

                        stroke="#64748b"

                        tick={{

                          fill: "#64748b",

                          fontSize: 12,

                        }}

                      />

                      <YAxis

                        domain={[0, 100]}

                        stroke="#64748b"

                        tick={{

                          fill: "#64748b",

                          fontSize: 12,

                        }}

                      />

                      <Tooltip

                        contentStyle={{

                          backgroundColor: "#0f172a",

                          border:

                            "1px solid #334155",

                          borderRadius: "12px",

                          color: "#ffffff",

                        }}

                      />

                      <Line

                        type="monotone"

                        dataKey="wellbeing"

                        name="Wellbeing"

                        stroke="#22d3ee"

                        strokeWidth={3}

                        dot={{ r: 5 }}

                        activeDot={{ r: 7 }}

                      />

                    </LineChart>

                  </ResponsiveContainer>

                </div>

              </div>

              {/* Daily Signals Chart */}

              <div>

                <div className="flex items-center justify-between mb-4">

                  <div>

                    <h4 className="text-sm font-medium text-slate-300">

                      Daily signals

                    </h4>

                    <p className="text-xs text-slate-600 mt-1">

                      Stress, energy and workload levels

                    </p>

                  </div>

                  <span className="text-xs text-slate-500">

                    0–10

                  </span>

                </div>

                <div className="h-[280px] w-full">

                  <ResponsiveContainer

                    width="100%"

                    height="100%"

                  >

                    <LineChart

                      data={chartData}

                      margin={{

                        top: 10,

                        right: 20,

                        left: 0,

                        bottom: 10,

                      }}

                    >

                      <CartesianGrid

                        strokeDasharray="3 3"

                        stroke="#1e293b"

                      />

                      <XAxis

                        dataKey="date"

                        stroke="#64748b"

                        tick={{

                          fill: "#64748b",

                          fontSize: 12,

                        }}

                      />

                      <YAxis

                        domain={[0, 10]}

                        stroke="#64748b"

                        tick={{

                          fill: "#64748b",

                          fontSize: 12,

                        }}

                      />

                      <Tooltip

                        contentStyle={{

                          backgroundColor: "#0f172a",

                          border:

                            "1px solid #334155",

                          borderRadius: "12px",

                          color: "#ffffff",

                        }}

                      />

                      <Legend />

                      <Line

                        type="monotone"

                        dataKey="stress"

                        name="Stress"

                        stroke="#f87171"

                        strokeWidth={2}

                        dot={{ r: 4 }}

                        activeDot={{ r: 6 }}

                      />

                      <Line

                        type="monotone"

                        dataKey="energy"

                        name="Energy"

                        stroke="#34d399"

                        strokeWidth={2}

                        dot={{ r: 4 }}

                        activeDot={{ r: 6 }}

                      />

                      <Line

                        type="monotone"

                        dataKey="workload"

                        name="Workload"

                        stroke="#fb923c"

                        strokeWidth={2}

                        dot={{ r: 4 }}

                        activeDot={{ r: 6 }}

                      />

                    </LineChart>

                  </ResponsiveContainer>

                </div>

              </div>

            </>

          ) : (

            <div className="py-12 text-center">

              <BarChart3 className="w-10 h-10 text-slate-700 mx-auto mb-4" />

              <h4 className="text-slate-300 font-medium">

                More data needed

              </h4>

              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">

                Complete at least two check-ins

                to see your wellbeing trends and

                personal insights here.

              </p>

              <button

                onClick={() =>

                  navigate("/check-in")

                }

                className="mt-5 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-medium hover:bg-cyan-400 transition"

              >

                Complete check-in

              </button>

            </div>

          )}

        </section>

        {/* Personalized Recommendations */}
        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Personalized recommendations</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Practical suggestions based on your latest check-in
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500">
              Local recommendation engine
            </span>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((recommendation, index) => (
                <article
                  key={`${recommendation.type}-${recommendation.title}-${index}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </span>
                      <span className="text-xs uppercase tracking-wide text-slate-500">
                        {recommendation.type}
                      </span>
                    </div>
                    <span
                      className={`flex-shrink-0 text-xs px-2.5 py-1 rounded-full border ${getRecommendationPriorityStyle(
                        recommendation.priority
                      )}`}
                    >
                      {recommendation.priority} priority
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-100 mb-2">
                    {recommendation.title}
                  </h4>
                  <p className="text-sm leading-6 text-slate-400">
                    {recommendation.message}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm text-slate-300">
                No recommendations available yet.
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Complete a check-in to receive suggestions tailored to your reported workload, energy, breaks and rest.
              </p>
              <button
                onClick={() => navigate("/check-in")}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300"
              >
                Complete a check-in <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-xs text-slate-600 mt-4">
            These suggestions support personal planning and are not medical advice or a diagnosis.
          </p>
        </section>

        {/* Main Content */}

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Today's Tasks */}

          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="flex items-center justify-between mb-6">

              <div>

                <h3 className="text-lg font-semibold">

                  Today's tasks

                </h3>

                <p className="text-sm text-slate-500 mt-1">

                  Keep your workload visible and

                  manageable.

                </p>

              </div>

              <button

                onClick={() =>

                  setShowTaskForm(true)

                }

                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 text-sm text-slate-200 hover:bg-slate-700 transition"

              >

                <Plus className="w-4 h-4" />

                Add task

              </button>

            </div>

            {/* Add Task Form */}

            {showTaskForm && (

              <div className="mb-6 rounded-2xl border border-slate-700 bg-slate-950 p-5">

                <div className="flex items-center justify-between mb-5">

                  <div>

                    <h4 className="font-semibold">

                      Create a new task

                    </h4>

                    <p className="text-xs text-slate-500 mt-1">

                      Add something you want to

                      complete.

                    </p>

                  </div>

                  <button

                    onClick={() =>

                      setShowTaskForm(false)

                    }

                    className="text-slate-500 hover:text-white"

                  >

                    <X className="w-5 h-5" />

                  </button>

                </div>

                <form

                  onSubmit={handleCreateTask}

                  className="space-y-4"

                >

                  {/* Task Title */}

                  <div>

                    <label className="block text-sm text-slate-400 mb-2">

                      Task title

                    </label>

                    <input

                      type="text"

                      value={newTask.title}

                      onChange={(e) =>

                        setNewTask({

                          ...newTask,

                          title: e.target.value,

                        })

                      }

                      placeholder="e.g. Complete project documentation"

                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-600 outline-none focus:border-cyan-500"

                      autoFocus

                    />

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Priority */}

                    <div>

                      <label className="block text-sm text-slate-400 mb-2">

                        Priority

                      </label>

                      <select

                        value={newTask.priority}

                        onChange={(e) =>

                          setNewTask({

                            ...newTask,

                            priority:

                              e.target.value as NewTask["priority"],

                          })

                        }

                        className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"

                      >

                        <option value="Low">

                          Low

                        </option>

                        <option value="Medium">

                          Medium

                        </option>

                        <option value="High">

                          High

                        </option>

                      </select>

                    </div>

                    {/* Due Date */}

                    <div>

                      <label className="block text-sm text-slate-400 mb-2">

                        Due date

                      </label>

                      <input

                        type="date"

                        value={newTask.dueDate}

                        onChange={(e) =>

                          setNewTask({

                            ...newTask,

                            dueDate:

                              e.target.value,

                          })

                        }

                        className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"

                      />

                    </div>

                  </div>

                  <div className="flex justify-end gap-3 pt-2">

                    <button

                      type="button"

                      onClick={() =>

                        setShowTaskForm(false)

                      }

                      className="px-4 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition"

                    >

                      Cancel

                    </button>

                    <button

                      type="submit"

                      disabled={

                        creatingTask ||

                        !newTask.title.trim()

                      }

                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-medium hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition"

                    >

                      {creatingTask && (

                        <Loader2 className="w-4 h-4 animate-spin" />

                      )}

                      {creatingTask

                        ? "Creating..."

                        : "Create task"}

                    </button>

                  </div>

                </form>

              </div>

            )}

            {/* Task List */}

            <div className="space-y-3">

              {tasks.length === 0 ? (

                <div className="py-10 text-center">

                  <ListTodo className="w-8 h-8 text-slate-700 mx-auto mb-3" />

                  <p className="text-slate-500">

                    No tasks yet.

                  </p>

                  <button

                    onClick={() =>

                      setShowTaskForm(true)

                    }

                    className="mt-3 text-sm text-cyan-400 hover:text-cyan-300"

                  >

                    Create your first task

                  </button>

                </div>

              ) : (

                tasks

                  .slice(0, 6)

                  .map((task) => (

                    <div

                      key={task._id}

                      className={`flex items-center gap-4 p-4 rounded-xl border transition ${

                        task.completed

                          ? "border-slate-800 bg-slate-950/50"

                          : "border-slate-800 bg-slate-950 hover:border-slate-700"

                      }`}

                    >

                      <button

                        onClick={() =>

                          handleToggleTask(task)

                        }

                        className="flex-shrink-0"

                        title={

                          task.completed

                            ? "Mark as incomplete"

                            : "Mark as completed"

                        }

                      >

                        <CheckCircle2

                          className={`w-5 h-5 ${

                            task.completed

                              ? "text-emerald-400"

                              : "text-slate-600 hover:text-cyan-400"

                          }`}

                        />

                      </button>

                      <div className="flex-1 min-w-0">

                        <p

                          className={`font-medium truncate ${

                            task.completed

                              ? "text-slate-500 line-through"

                              : "text-slate-200"

                          }`}

                        >

                          {task.title}

                        </p>

                        {task.dueDate && (

                          <p className="text-xs text-slate-600 mt-1">

                            Due{" "}

                            {new Date(

                              task.dueDate

                            ).toLocaleDateString()}

                          </p>

                        )}

                      </div>

                      <span

                        className={`text-xs px-2.5 py-1 rounded-full border ${getPriorityStyle(

                          task.priority

                        )}`}

                      >

                        {task.priority}

                      </span>

                    </div>

                  ))

              )}

            </div>

            {tasks.length > 6 && (

              <button className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 mt-5">

                View all tasks

                <ArrowRight className="w-4 h-4" />

              </button>

            )}

          </div>

          {/* Personal Insight */}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="flex items-center gap-3 mb-5">

              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">

                <Sparkles className="w-5 h-5 text-cyan-400" />

              </div>

              <div>

                <h3 className="font-semibold">

                  Personal insight

                </h3>

                <p className="text-xs text-slate-500">

                  Based on your latest check-in

                </p>

              </div>

            </div>

            {latestCheckIn ? (

              <div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                  <p className="text-sm text-slate-300 leading-6">

                    {getStateDescription(

                      latestCheckIn.wellbeingState

                    )}

                  </p>

                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">

                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">

                      <Activity className="w-4 h-4" />

                      Stress

                    </div>

                    <p className="text-xl font-semibold">

                      {latestCheckIn.stressLevel}/10

                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">

                      <TrendingUp className="w-4 h-4" />

                      Energy

                    </div>

                    <p className="text-xl font-semibold">

                      {latestCheckIn.energyLevel}/10

                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">

                      <Clock3 className="w-4 h-4" />

                      Work hours

                    </div>

                    <p className="text-xl font-semibold">

                      {latestCheckIn.hoursWorked}h

                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">

                      <Coffee className="w-4 h-4" />

                      Break

                    </div>

                    <p className="text-xl font-semibold">

                      {latestCheckIn.breakDuration}m

                    </p>

                  </div>

                </div>

              </div>

            ) : (

              <div className="text-center py-8">

                <Target className="w-8 h-8 text-slate-700 mx-auto mb-3" />

                <p className="text-sm text-slate-500">

                  Complete a check-in to receive

                  your personal insight.

                </p>

                <button

                  onClick={() =>

                    navigate("/check-in")

                  }

                  className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"

                >

                  Start check-in →

                </button>

              </div>

            )}

          </div>

        </section>

      </main>

    </div>

  );

}

export default DashboardPage;
