const express = require("express");

const {
  createCheckIn,
  getCheckIns,
  markBurnoutAlertReviewed,
} = require("../controllers/checkInController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All check-in routes require authentication
router.use(protect);

// Create a new check-in
router.post("/", createCheckIn);

// Get current user's check-ins
router.get("/", getCheckIns);

// Mark a burnout alert as reviewed
router.patch("/:id/review", markBurnoutAlertReviewed);

module.exports = router;