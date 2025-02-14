const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const {
  registerHealthcareWorker,
  getAllHealthcareWorkers,
  deleteHealthcareWorker,
} = require("../controllers/healthWorkerController");

const router = Router();

// create/register health worker
router.post("/", authorizeRole(["Administrator"]), registerHealthcareWorker);

// get all health workers
router.get("/", authorizeRole(["Administrator"]), getAllHealthcareWorkers);

// delete health workers
router.delete("/:username", authorizeRole(["Administrator"]), deleteHealthcareWorker);

module.exports = router;
