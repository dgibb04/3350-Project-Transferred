const pool = require("../db/db");

// 🟢 Get all patients for a specific healthcare worker
const getPatientsForHealthcareWorker = async (username) => {
  const query = `
    SELECT healthcardno AS id, fullname AS name 
    FROM patient 
    WHERE registeredby = $1
  `;
  const result = await pool.query(query, [username]);
  return result.rows;
};

//  Get questionnaire responses for a specific patient
const getPatientQuestionnaires = async (healthcardno, username) => {
  // Verify that the healthcare worker is assigned to this patient
  const patientCheck = await pool.query(
    "SELECT registeredby FROM patient WHERE healthcardno = $1",
    [healthcardno]
  );

  if (patientCheck.rows.length === 0) {
    return null; // Patient not found
  }

  if (patientCheck.rows[0].registeredby !== username) {
    return "Unauthorized"; // Healthcare worker does not have access
  }

  // Fetch questionnaire responses for the patient
  const query = `
    SELECT questionnaireid AS id, lasteyeexam AS date
    FROM questionnaireresponse 
    WHERE patient = $1
  `;
  const result = await pool.query(query, [healthcardno]);
  return result.rows;
};


// 🟢 Get full questionnaire details
const getExpandedQuestionnaire = async (patientId, questionnaireId) => {
  const query = `
    SELECT * 
    FROM questionnaireresponse 
    WHERE patient = $1 AND questionnaireid = $2
  `;
  const result = await pool.query(query, [patientId, questionnaireId]);
  return result.rows[0]; // Expecting one row
};





module.exports = {
  getPatientsForHealthcareWorker,
  getPatientQuestionnaires,
  getExpandedQuestionnaire
};
