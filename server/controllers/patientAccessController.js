const { getPatientsForHealthcareWorker, getPatientQuestionnaires, getExpandedQuestionnaire } = require("../models/PatientAccess");

// 🟢 Get all patients assigned to the authenticated healthcare worker
const fetchPatientsForHealthcareWorker = async (req, res, next) => {
  try {

    const patients = await getPatientsForHealthcareWorker(req.user.username);

    if (!patients.length) {
      return res.status(404).json({ message: "No patients found" });
    }

    res.status(200).json(patients);
  } catch (err) {
    return next(err);
  }
};

// 🟢 Get questionnaire responses for a specific patient (Only if assigned to the authenticated healthcare worker)
const fetchPatientQuestionnaires = async (req, res, next) => {
  try {

    const { healthcardno } = req.params;
    const responses = await getPatientQuestionnaires(healthcardno, req.user.username);

    if (responses === null) {
      return res.status(404).json({ message: "Patient not found" });
    }
    if (!responses.length) {
      return res.status(404).json({ message: "No questionnaire responses found" });
    }

    res.status(200).json(responses);
  } catch (err) {
    return next(err);
  }
};

// 🟢 Fetch a specific questionnaire's full details
const fetchExpandedQuestionnaire = async (req, res, next) => {
  try {

    const { patientId, questionnaireId } = req.params;

    // Fetch the questionnaire
    const questionnaire = await getExpandedQuestionnaire(patientId, questionnaireId);

    if (!questionnaire) {
      return res.status(404).json({ message: "Questionnaire not found" });
    }

    res.status(200).json(questionnaire);
  } catch (err) {
    return next(err);
  }
};



module.exports = { fetchPatientsForHealthcareWorker, fetchPatientQuestionnaires, fetchExpandedQuestionnaire };
