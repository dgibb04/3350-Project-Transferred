const { Router } = require("express");
const { fetchAllHealthCamps } = require("../controllers/healthCampController");
const { authorizeRole } = require("../middlewares/authMiddleware");

const router = Router();

// Route to get all health camps, accessible to any logged-in user
router.get("/", authorizeRole(["Administrator", "HealthcareWorker", "DataAnalyst"]), fetchAllHealthCamps);

module.exports = router;