
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Clock,
  History,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Bookmark,
  RotateCcw,
} from "lucide-react";

const API_URL = "http://localhost:5000";

type RecommendationStatus = "Pending" | "Saved" | "Completed";

type Recommendation = {
  _id: string;
  type: string;
  priority: "High" | "Medium" | "Low";
  title: string;
  message: string;
  status?: RecommendationStatus;
  completedAt?: string | null;
};

type HistoryItem = {
  _id: string;
  recommendations: Recommendation[];
  wellbeingScore?: number;
  wellbeingState?: string;
  createdAt: string;
  checkInId?: {
    _id: string;
    createdAt: string;
  } | null;
};

function RecommendationHistoryPage() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/recommendation-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setHistory(response.data.history || []);
    } catch (err) {
      console.error("History fetch error:", err);
      setError("Unable to load recommendation history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const updateStatus = async (
    historyId: string,
    recommendationId: string,
    status: RecommendationStatus
  ) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const actionKey = `${historyId}-${recommendationId}`;

    try {
      setUpdatingId(actionKey);
      setActionMessage("");
      setError("");

      const response = await axios.patch(
        `${API_URL}/api/recommendation-history/${historyId}/recommendations/${recommendationId}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedRecommendation: Recommendation = response.data.recommendation;

      setHistory((currentHistory) =>
        currentHistory.map((item) =>
          item._id !== historyId
            ? item
            : {
                ...item,
                recommendations: item.recommendations.map((recommendation) =>
                  recommendation._id === recommendationId
                    ? {
                        ...recommendation,
                        status: updatedRecommendation.status,
                        completedAt: updatedRecommendation.completedAt,
                      }
                    : recommendation
                ),
              }
        )
      );

      setActionMessage(
        status === "Completed"
          ? "Recommendation marked as completed."
          : status === "Saved"
            ? "Recommendation saved for later."
            : "Recommendation moved back to pending."
      );
    } catch (err) {
      console.error("Recommendation status update error:", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to update this recommendation. Please try again."
        );
      } else {
        setError("Unable to update this recommendation. Please try again.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityStyle = (priority: Recommendation["priority"]) => {
    switch (priority) {
      case "High":
        return "border-red-500/30 bg-red-500/10 text-red-400";
      case "Medium":
        return "border-amber-500/30 bg-amber-500/10 text-amber-400";
      default:
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }
  };

  const getStatusStyle = (status: RecommendationStatus) => {
    switch (status) {
      case "Completed":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
      case "Saved":
        return "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";
      default:
        return "border-slate-700 bg-slate-800/70 text-slate-300";
    }
  };

  const allRecommendations = history.flatMap((item) => item.recommendations);
  const completedCount = allRecommendations.filter(
    (recommendation) => recommendation.status === "Completed"
  ).length;
  const savedCount = allRecommendations.filter(
    (recommendation) => recommendation.status === "Saved"
  ).length;
  const pendingCount = allRecommendations.filter(
    (recommendation) =>
      !recommendation.status || recommendation.status === "Pending"
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
              <History className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-cyan-400">
                WELLBEING AT WORK
              </p>
              <h1 className="text-lg font-semibold">
                Recommendation History
              </h1>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <p className="mb-2 text-xs font-medium tracking-widest text-slate-500">
            YOUR PERSONAL WELLBEING JOURNEY
          </p>
          <h2 className="text-3xl font-semibold tracking-tight">
            Past recommendations
          </h2>
          <p className="mt-3 max-w-2xl text-slate-400">
            Review suggestions generated from your previous check-ins, save
            useful actions for later, and track your progress.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading recommendation history...
          </div>
        ) : error && history.length === 0 ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
            <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-400" />
            <p className="text-slate-300">{error}</p>
            <button
              onClick={fetchHistory}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-16 text-center">
            <Sparkles className="mx-auto mb-4 h-10 w-10 text-slate-600" />
            <h3 className="text-lg font-semibold">No history yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Complete a check-in and open your dashboard recommendations to
              create your first history record.
            </p>
            <button
              onClick={() => navigate("/check-in")}
              className="mt-5 rounded-xl bg-cyan-500 px-4 py-2.5 font-medium text-slate-950 transition hover:bg-cyan-400"
            >
              Complete a check-in
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <p className="text-sm text-slate-400">Check-ins</p>
                <p className="mt-1 text-2xl font-semibold">{history.length}</p>
              </div>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <p className="text-sm text-slate-400">Completed</p>
                <p className="mt-1 text-2xl font-semibold text-emerald-400">
                  {completedCount}
                </p>
              </div>
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                <p className="text-sm text-slate-400">Saved</p>
                <p className="mt-1 text-2xl font-semibold text-cyan-400">
                  {savedCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <p className="text-sm text-slate-400">Pending</p>
                <p className="mt-1 text-2xl font-semibold">{pendingCount}</p>
              </div>
            </div>

            {actionMessage && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-300"
              >
                {actionMessage}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <div className="space-y-6">
              {history.map((item) => (
                <section
                  key={item._id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
                >
                  <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10">
                        <Sparkles className="h-5 w-5 text-cyan-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">
                          Wellbeing recommendations
                        </h3>
                        <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.wellbeingScore !== undefined && (
                        <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300">
                          Score:{" "}
                          <strong className="text-cyan-400">
                            {item.wellbeingScore}/100
                          </strong>
                        </span>
                      )}
                      {item.wellbeingState && (
                        <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300">
                          {item.wellbeingState}
                        </span>
                      )}
                    </div>
                  </div>

                  {item.recommendations.length === 0 ? (
                    <p className="rounded-xl border border-slate-800 p-4 text-sm text-slate-400">
                      No recommendations were generated for this check-in.
                    </p>
                  ) : (
                    <div className="grid gap-3">
                      {item.recommendations.map((recommendation, index) => {
                        const status = recommendation.status || "Pending";
                        const actionKey = `${item._id}-${recommendation._id}`;
                        const isUpdating = updatingId === actionKey;

                        return (
                          <article
                            key={recommendation._id || `${item._id}-${index}`}
                            className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                  {recommendation.type}
                                </span>
                                <h4 className="mt-1 font-medium text-slate-100">
                                  {recommendation.title}
                                </h4>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-medium ${getPriorityStyle(
                                    recommendation.priority
                                  )}`}
                                >
                                  {recommendation.priority} priority
                                </span>
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(
                                    status
                                  )}`}
                                >
                                  {status}
                                </span>
                              </div>
                            </div>

                            <p className="text-sm leading-6 text-slate-400">
                              {recommendation.message}
                            </p>

                            {status === "Completed" &&
                              recommendation.completedAt && (
                                <p className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Completed on{" "}
                                  {new Date(
                                    recommendation.completedAt
                                  ).toLocaleString("en-IN")}
                                </p>
                              )}

                            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-4">
                              {status !== "Saved" && status !== "Completed" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() =>
                                    updateStatus(item._id, recommendation._id, "Saved")
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/30 px-3 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {isUpdating ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Bookmark className="h-3.5 w-3.5" />
                                  )}
                                  Save for Later
                                </button>
                              )}

                              {status !== "Completed" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() =>
                                    updateStatus(
                                      item._id,
                                      recommendation._id,
                                      "Completed"
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {isUpdating ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  )}
                                  Mark Completed
                                </button>
                              )}

                              {status !== "Pending" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() =>
                                    updateStatus(
                                      item._id,
                                      recommendation._id,
                                      "Pending"
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {isUpdating ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <RotateCcw className="h-3.5 w-3.5" />
                                  )}
                                  Reopen
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default RecommendationHistoryPage;
