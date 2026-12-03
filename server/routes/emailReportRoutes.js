const express = require("express");
const router = express.Router();

const {
  emailReportController,
} = require("../controllers/emailReportController");

const authMiddleware = require("../middleware/authMiddleware");

router.post(
  "/",
  authMiddleware,
  express.raw({
    type: "application/pdf",
    limit: "10mb",
  }),
  emailReportController
);

module.exports = router;