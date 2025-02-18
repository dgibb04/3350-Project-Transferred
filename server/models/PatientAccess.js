const pool = require("../db/db");

// get patient, used to check if a patient with a given id or email exists already
const getPatient = async (healthCardNo, email) => {
  const query = `SELECT * FROM Patient WHERE healthCardNo = $1 OR email = $2`;
  const result = await pool.query(query, [healthCardNo, email]);
  return result;
}

// register patient
const createPatient = async (
  registeredBy,
  dateOfBirth,
  email,
  fullName,
  gender,
  healthCardNo,
  healthcamp,
  height,
  homeLocation,
  language,
  phoneNumber,
  relativeContactName,
  relativeContactPhone,
  weight
) => {
  console.log("Healthcamp: ", healthcamp);
  const query = `INSERT INTO Patient (registeredBy, dateofbirth, email, fullname, gender, healthcardno, healthcamp, height, homelocation, language, phonenumber, relativecontactname, relativecontactphone, weight) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`;
  const result = await pool.query(query, [
    registeredBy,
    dateOfBirth,
    email,
    fullName,
    gender,
    healthCardNo,
    healthcamp,
    height,
    homeLocation,
    language,
    phoneNumber,
    relativeContactName,
    relativeContactPhone,
    weight
  ]);
  return result.rows[0];
}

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
    SELECT questionnaireresponseid AS id, createdat AS date
    FROM questionnaireresponse 
    WHERE patient = $1
  `;
  const result = await pool.query(query, [healthcardno]);
  return result.rows;
};


// 🟢 Get full questionnaire details
const getExpandedQuestionnaire = async (healthcardno, questionnaireId) => {
  const query = `
    SELECT * 
    FROM questionnaireresponse 
    WHERE patient = $1 AND questionnaireresponseid = $2
  `;
  const result = await pool.query(query, [healthcardno, questionnaireId]);
  return result.rows[0]; // Expecting one row
};

//  Get questionnaire responses for a specific patient
const getPatientData = async (healthcardno, username) => {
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
      SELECT *
      FROM patient 
      WHERE healthcardno = $1
    `;
    const result = await pool.query(query, [healthcardno]);
    return result.rows;
  };



module.exports = {
  getPatientsForHealthcareWorker,
  getPatientQuestionnaires,
  getExpandedQuestionnaire,
  getPatientData,
  getPatient,
  createPatient
};
