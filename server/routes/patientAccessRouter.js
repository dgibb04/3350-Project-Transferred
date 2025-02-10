const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const { 
  fetchPatientsForHealthcareWorker, 
  fetchPatientQuestionnaires,
  fetchExpandedQuestionnaire, 
} = require("../controllers/patientAccessController");

const router = Router();

// 🟢 Authenticate first, then check role
router.get("/patients", 
  authorizeRole(["HealthcareWorker"]), 
  fetchPatientsForHealthcareWorker
);

router.get("/questionnaires/:healthcardno", 
  authorizeRole(["HealthcareWorker"]), 
  fetchPatientQuestionnaires
);

router.get("/questionnaires/:patientId/:questionnaireId", 
    authorizeRole(["HealthcareWorker"]), 
    fetchExpandedQuestionnaire
  );


module.exports = router;
