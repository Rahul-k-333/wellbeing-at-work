const express = require("express");
const router = express.Router();

const {
  getEmailHistory,
} = require("../controllers/emailHistoryController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getEmailHistory);

module.exports = router;