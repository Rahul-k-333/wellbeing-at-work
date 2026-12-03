import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import CheckInPage from "./pages/CheckInPage";
import RecommendationHistoryPage from "./pages/RecommendationHistoryPage";
import EmailHistoryPage from "./pages/EmailHistoryPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route
          path="/recommendation-history"
          element={<RecommendationHistoryPage />}
        />
        <Route
          path="/email-history"
          element={<EmailHistoryPage />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;