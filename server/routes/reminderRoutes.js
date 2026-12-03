
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  updateReminderSettings,
  getReminderSettings,
} = require("../controllers/reminderController");

router.get("/", authMiddleware, getReminderSettings);

router.put("/", authMiddleware, updateReminderSettings);

module.exports = router;
