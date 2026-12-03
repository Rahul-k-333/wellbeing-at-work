const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  downloadWellbeingReport,
} = require("../controllers/wellbeingReportController");

router.get("/", authMiddleware, downloadWellbeingReport);

module.exports = router;