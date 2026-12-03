
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getDailyActionPlan,
  updateDailyActionCompletion,
  getDailyActionAnalytics,
} = require("../controllers/dailyActionPlanController");

router.get("/", authMiddleware, getDailyActionPlan);
router.get("/analytics", authMiddleware, getDailyActionAnalytics);

router.patch(
  "/completion",
  authMiddleware,
  updateDailyActionCompletion
);

module.exports = router;
