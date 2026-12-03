
const express = require("express");

const {
  getRecommendationHistory,
  updateRecommendationStatus,
} = require("../controllers/recommendationHistoryController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getRecommendationHistory);

router.patch(
  "/:historyId/recommendations/:recommendationId",
  updateRecommendationStatus
);

module.exports = router;
