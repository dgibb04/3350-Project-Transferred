const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const {
  fetchPatientsForHealthcareWorker,
  fetchPatientQuestionnaires,
  fetchExpandedQuestionnaire,
  fetchPatientData,
  registerPatient,
  submitQuestionnaire,
  getAggregatedPatientData,
  getAllHomeLocations,
} = require("../controllers/patientAccessController");
const {
  validateRequiredFields,
} = require("../middlewares/validateRequiredFields");

const router = Router();

router.get(
  "/patients/:healthcardno",
  authorizeRole(["HealthcareWorker"]),
  fetchPatientData
);

router.get(
  "/patients",
  authorizeRole(["HealthcareWorker"]),
  fetchPatientsForHealthcareWorker
);

router.get(
  "/questionnaires/:healthcardno",
  authorizeRole(["HealthcareWorker"]),
  fetchPatientQuestionnaires
);

router.get(
  "/questionnaires/:healthcardno/:questionnaireId",
  authorizeRole(["HealthcareWorker"]),
  fetchExpandedQuestionnaire
);

router.post(
  "/patients",
  authorizeRole(["HealthcareWorker"]),
  validateRequiredFields([
    "healthCardNo",
    "fullName",
    "healthcamp",
    "dateOfBirth",
  ]),
  registerPatient
);

router.post(
  "/questionnaires",
  authorizeRole(["HealthcareWorker"]),
  validateRequiredFields([
    "healthCardNo",
    "visionLoss",
    "redness",
    "watering",
    "itching",
    "pain",
    "HTN",
    "DM",
    "heartDisease",
    "allergyDrops",
    "allergyTablets",
    "allergySeasonal",
    "contactLenses",
    "surgery",
    "lasers",
  ]),
  submitQuestionnaire
);

// router to get aggregated patient data based on filters
router.get(
  "/aggregated",
  authorizeRole(["DataAnalyst"]),
  getAggregatedPatientData
);

// router to get home locations
router.get("/home-location",
  authorizeRole(["DataAnalyst"]),
  getAllHomeLocations
);

module.exports = router;
