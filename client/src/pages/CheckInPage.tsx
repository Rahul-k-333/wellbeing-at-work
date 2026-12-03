import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  CheckCircle2,
  HeartPulse,
  Send,
} from "lucide-react";

const API_URL = "http://localhost:5000";

function CheckInPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    stressLevel: 5,
    energyLevel: 5,
    workload: 5,
    mood: "Good",
    hoursWorked: 8,
    meetingCount: 3,
    breakDuration: 30,
    sleepDuration: 7,
    personalNote: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (
    field: string,
    value: string | number
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in again.");
        return;
      }

      const response = await axios.post(
        `${API_URL}/api/checkins`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSuccess(
          `Check-in saved! Your wellbeing score is ${response.data.checkIn.wellbeingScore}/100.`
        );

        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      }
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to save check-in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getSliderLabel = (value: number) => {
    if (value <= 3) return "Low";
    if (value <= 6) return "Moderate";
    if (value <= 8) return "High";
    return "Very High";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <HeartPulse className="text-emerald-400" size={22} />
            <span className="font-semibold">
              Wellbeing Check-in
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-emerald-400">
            DAILY CHECK-IN
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            How are you doing today?
          </h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Take a moment to reflect on your workload, energy and
            wellbeing. Your responses stay within your personal
            wellbeing dashboard.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Stress */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Stress Level</h2>
                <p className="text-sm text-slate-500">
                  How stressed do you feel right now?
                </p>
              </div>

              <span className="text-2xl font-bold text-emerald-400">
                {formData.stressLevel}/10
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              value={formData.stressLevel}
              onChange={(e) =>
                handleChange(
                  "stressLevel",
                  Number(e.target.value)
                )
              }
              className="w-full accent-emerald-500"
            />

            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Low</span>
              <span>
                {getSliderLabel(formData.stressLevel)}
              </span>
              <span>Very High</span>
            </div>
          </div>

          {/* Energy */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Energy Level</h2>
                <p className="text-sm text-slate-500">
                  How energetic do you feel?
                </p>
              </div>

              <span className="text-2xl font-bold text-cyan-400">
                {formData.energyLevel}/10
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              value={formData.energyLevel}
              onChange={(e) =>
                handleChange(
                  "energyLevel",
                  Number(e.target.value)
                )
              }
              className="w-full accent-cyan-500"
            />

            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Low</span>
              <span>Moderate</span>
              <span>High</span>
            </div>
          </div>

          {/* Workload */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Workload</h2>
                <p className="text-sm text-slate-500">
                  How heavy is your current workload?
                </p>
              </div>

              <span className="text-2xl font-bold text-purple-400">
                {formData.workload}/10
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              value={formData.workload}
              onChange={(e) =>
                handleChange(
                  "workload",
                  Number(e.target.value)
                )
              }
              className="w-full accent-purple-500"
            />

            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Light</span>
              <span>Moderate</span>
              <span>Heavy</span>
            </div>
          </div>

          {/* Mood */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-semibold">Mood</h2>
            <p className="mb-4 text-sm text-slate-500">
              How would you describe your mood?
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                "Very Low",
                "Low",
                "Neutral",
                "Good",
                "Excellent",
              ].map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() =>
                    handleChange("mood", mood)
                  }
                  className={`rounded-xl border px-3 py-3 text-sm transition ${
                    formData.mood === mood
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : "border-slate-700 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Work details */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-5 font-semibold">
              Work & Recovery
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Hours Worked
                </label>

                <input
                  type="number"
                  min="0"
                  max="16"
                  step="0.5"
                  value={formData.hoursWorked}
                  onChange={(e) =>
                    handleChange(
                      "hoursWorked",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Meeting Count
                </label>

                <input
                  type="number"
                  min="0"
                  max="20"
                  value={formData.meetingCount}
                  onChange={(e) =>
                    handleChange(
                      "meetingCount",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Break Duration (minutes)
                </label>

                <input
                  type="number"
                  min="0"
                  max="180"
                  value={formData.breakDuration}
                  onChange={(e) =>
                    handleChange(
                      "breakDuration",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Sleep Duration (hours)
                </label>

                <input
                  type="number"
                  min="0"
                  max="12"
                  step="0.5"
                  value={formData.sleepDuration}
                  onChange={(e) =>
                    handleChange(
                      "sleepDuration",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-semibold">Personal Note</h2>

            <p className="mb-4 text-sm text-slate-500">
              Anything you'd like to remember about today?
            </p>

            <textarea
              rows={4}
              maxLength={1000}
              value={formData.personalNote}
              onChange={(e) =>
                handleChange(
                  "personalNote",
                  e.target.value
                )
              }
              placeholder="Optional note..."
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-500"
            />
          </div>

          {/* Messages */}
          {success && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-400">
              <CheckCircle2 size={20} />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={18} />

            {loading
              ? "Saving Check-in..."
              : "Save Check-in"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default CheckInPage;