import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Mail,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000";

type EmailReport = {
  _id: string;
  recipient: string;
  reportPeriod: string;
  status: "Sent" | "Failed";
  sentAt: string;
};

const EmailHistoryPage = () => {
  const navigate = useNavigate();

  const [history, setHistory] = useState<EmailReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryingId, setRetryingId] = useState("");

  const fetchEmailHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/api/email-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setHistory(response.data.history || []);
    } catch (error) {
      console.error("Email history error:", error);
      setError("Unable to load email history.");
    } finally {
      setLoading(false);
    }
  };

  const retryEmailReport = async (report: EmailReport) => {
  try {
    setRetryingId(report._id);

    const token = localStorage.getItem("token");

    // Generate the PDF again
    const rangeMap: Record<string, string> = {
      "Last 7 Days": "7",
      "Last 30 Days": "30",
      "Last 90 Days": "90",
      "All Time": "all",
    };

    const range = rangeMap[report.reportPeriod] || "all";

    const pdfResponse = await axios.get(
      `${API_URL}/api/wellbeing-pdf?range=${range}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      }
    );

    // Send the generated PDF through email
    const emailResponse = await axios.post(
      `${API_URL}/api/email-report?range=${range}`,
      pdfResponse.data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/pdf",
        },
      }
    );

    alert(emailResponse.data.message);

    await fetchEmailHistory();
  } catch (error) {
    console.error("Retry email error:", error);
    alert("Unable to resend the report. Please try again.");
    await fetchEmailHistory();
  } finally {
    setRetryingId("");
  }
};

  useEffect(() => {
    fetchEmailHistory();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-5xl mx-auto">

        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-slate-300 hover:text-white"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>

          <button
            onClick={fetchEmailHistory}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <Mail className="text-teal-400" size={30} />
          <h1 className="text-3xl font-bold">
            Email Report History
          </h1>
        </div>

        <p className="text-slate-400 mb-8">
          View your previously emailed wellbeing reports.
        </p>

        {loading ? (
          <div className="text-center py-16 text-slate-400">
            Loading email history...
          </div>
        ) : error ? (
          <div className="bg-red-900/30 border border-red-700 rounded-xl p-5 text-red-300">
            <AlertCircle className="inline mr-2" size={18} />
            {error}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
            <Mail className="mx-auto text-slate-500 mb-4" size={40} />
            <h2 className="text-xl font-semibold mb-2">
              No Email Reports Yet
            </h2>
            <p className="text-slate-400">
              Your sent wellbeing reports will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((report) => (
              <div
                key={report._id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="text-teal-400" size={18} />

                      <h2 className="font-semibold text-lg">
                        Wellbeing PDF Report
                      </h2>
                    </div>

                    <p className="text-slate-400 text-sm">
                      Recipient: {report.recipient}
                    </p>

                    <p className="text-slate-400 text-sm mt-1">
                      Report Period: {report.reportPeriod}
                    </p>

                    <p className="text-slate-500 text-sm mt-2 flex items-center gap-2">
                      <Clock size={14} />
                      {new Date(report.sentAt).toLocaleString()}
                    </p>
                  </div>

            <div className="flex flex-col items-start gap-3">
              {report.status === "Sent" ? (
                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-green-900/40 text-green-400 text-sm">
                  <CheckCircle2 size={16} />
                  Sent
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/40 text-red-400 text-sm">
                    <AlertCircle size={16} />
                    Failed
                  </span>

                  <button
                    onClick={() => retryEmailReport(report)}
                    disabled={retryingId === report._id}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    <RefreshCw
                      size={15}
                      className={retryingId === report._id ? "animate-spin" : ""}
                    />
                    {retryingId === report._id ? "Retrying..." : "Retry"}
                  </button>
                </>
              )}
            </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailHistoryPage;