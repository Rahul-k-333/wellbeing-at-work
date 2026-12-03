
const express = require("express");
const router = express.Router();

const { downloadWellbeingPdf } = require("../controllers/wellbeingPdfController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, downloadWellbeingPdf);

module.exports = router;
