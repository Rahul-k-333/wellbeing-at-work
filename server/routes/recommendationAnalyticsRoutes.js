
const express = require("express");

const {
  getRecommendationAnalytics,
} = require("../controllers/recommendationAnalyticsController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getRecommendationAnalytics);

module.exports = router;
