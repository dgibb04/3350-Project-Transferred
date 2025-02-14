const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const {
  registerDataAnalyst,
  getAllDataAnalysts,
  deleteDataAnalyst,
} = require("../controllers/dataAnalystController");

const router = Router();

// create/register data analyst
router.post("/", authorizeRole(["Administrator"]), registerDataAnalyst);

// get all data analysts
router.get("/", authorizeRole(["Administrator"]), getAllDataAnalysts);

// delete data analyst
router.delete("/:username", authorizeRole(["Administrator"]), deleteDataAnalyst);

module.exports = router;
