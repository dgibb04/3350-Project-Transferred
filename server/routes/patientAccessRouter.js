const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const { 
  fetchPatientsForHealthcareWorker, 
  fetchPatientQuestionnaires,
  fetchExpandedQuestionnaire, 
  fetchPatientData,
} = require("../controllers/patientAccessController");

const router = Router();


router.get("/patients/:healthcardno", 
  authorizeRole(["HealthcareWorker"]), 
  fetchPatientData
);

router.get("/patients", 
    authorizeRole(["HealthcareWorker"]), 
    fetchPatientsForHealthcareWorker
  );

router.get("/questionnaires/:healthcardno", 
  authorizeRole(["HealthcareWorker"]), 
  fetchPatientQuestionnaires
);

router.get("/questionnaires/:healthcardno/:questionnaireId", 
    authorizeRole(["HealthcareWorker"]), 
    fetchExpandedQuestionnaire
  );


module.exports = router;
