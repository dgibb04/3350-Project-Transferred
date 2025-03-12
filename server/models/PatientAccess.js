const pool = require("../db/db");

// get patient, used to check if a patient with a given id or email exists already
const getPatient = async (healthCardNo) => {
  // const query = `SELECT * FROM Patient WHERE healthCardNo = $1 OR email = $2`;
  const query = `SELECT * FROM Patient WHERE healthCardNo = $1`; // Does not work if some patient's don't have an email, fix in next sprint?
  const result = await pool.query(query, [healthCardNo]);
  return result;
};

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
    weight,
  ]);
  return result.rows[0];
};

const createQuestionnaire = async (
  healthCardNo,
  submittedBy,
  visionLoss,
  visionLossEye,
  visionLossOnset,
  visionLossPain,
  visionLossDuration,
  redness,
  rednessEye,
  rednessOnset,
  rednessPain,
  rednessDuration,
  watering,
  wateringEye,
  wateringOnset,
  wateringPain,
  wateringDuration,
  wateringType,
  itching,
  itchingEye,
  itchingDuration,
  pain,
  painEye,
  painOnset,
  painDuration,
  HTN,
  DM,
  heartDisease,
  allergyDrops,
  allergyTablets,
  allergySeasonal,
  contactLenses,
  contactLensesLength,
  contactLensesFrequency,
  surgery,
  lasers
) => {
  try {
    const query =
      "INSERT INTO QuestionnaireResponse (patient,submittedby,lossofvision,eyewithloss,lossofvisiononset,lossofvisionpain,lossofvisionduration,redness,eyewithredness,rednessonset,rednesspain,rednessduration,watering,eyewithwatering,wateringonset,wateringpain,wateringduration,wateringdischarge,itching,eyewithitching,itchingduration,pain,eyewithpain,painonset,painduration,hypertension,diabetesmellitus,heartdisease,dropallergy,tabletallergy,seasonalallergy,contactlenses,contactlensesduration,contactlensesfrequency,cataractorinjury,retinallasers) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36) RETURNING *";
    const args = [
      healthCardNo,
      submittedBy,
      visionLoss,
      visionLossEye || null,
      visionLossOnset || null,
      visionLossPain || null,
      visionLossDuration || null,
      redness,
      rednessEye || null,
      rednessOnset || null,
      rednessPain || null,
      rednessDuration || null,
      watering,
      wateringEye || null,
      wateringOnset || null,
      wateringPain || null,
      wateringDuration || null,
      wateringType || null,
      itching,
      itchingEye || null,
      itchingDuration || null,
      pain,
      painEye || null,
      painOnset || null,
      painDuration || null,
      HTN,
      DM,
      heartDisease,
      allergyDrops,
      allergyTablets,
      allergySeasonal,
      contactLenses,
      contactLensesLength,
      contactLensesFrequency || null,
      surgery,
      lasers,
    ];
    console.log(args);
    const result = await pool.query(query, args);
    console.log(result);
    return result.rows[0];
  } catch (error) {
    console.error("Database error: ", error);
    throw error;
  }
};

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
  try {
    const query = `
        SELECT * 
        FROM questionnaireresponse 
        WHERE patient = $1 AND questionnaireresponseid = $2
      `;

    const result = await pool.query(query, [healthcardno, questionnaireId]);

    if (result.rows.length === 0) {
      return null; // ✅ Return null
    }

    return result.rows[0]; // ✅ Return the questionnaire if found
  } catch (error) {
    console.error("Error fetching expanded questionnaire:", error);
    throw error; // Ensure error handling in calling function
  }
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

// get all patient data for all patients (to aggregate)
const getAllPatientData = async () => {
  try {
    const query = `
    SELECT 
        p.homelocation,
        EXTRACT(YEAR FROM AGE(p.dateofbirth)) AS age, 
        p.height, 
        p.weight, 
        p.gender, 
        p.healthcamp, 
        qr.lossofvision,
        qr.eyewithloss,
        qr.lossofvisiononset,
        qr.lossofvisionpain,
        qr.lossofvisionduration,
        qr.redness, 
        qr.eyewithredness,
        qr.rednessonset,
        qr.rednesspain,
        qr.rednessduration,
        qr.watering,
        qr.eyewithwatering,
        qr.wateringonset,
        qr.wateringpain,
        qr.wateringduration,
        qr.wateringdischarge,
        qr.itching,
        qr.eyewithitching,
        qr.itchingduration,
        qr.pain,
        qr.eyewithpain,
        qr.painonset,
        qr.painduration,
        qr.hypertension,
        qr.diabetesmellitus,
        qr.heartdisease,
        qr.dropallergy,
        qr.tabletallergy,
        qr.seasonalallergy,
        qr.contactlenses,
        qr.contactlensesduration,
        qr.contactlensesfrequency,
        qr.cataractorinjury,
        qr.retinallasers
      FROM patient p
      JOIN questionnaireresponse qr ON p.healthcardno = qr.patient
    `;
    const result = await pool.query(query);
    console.log(result)
    return result.rows;
  } catch (err) {
    console.error("Error fetching patient aggregation data:", err);
    throw new Error("Database Error");
  }
};

module.exports = {
  getPatientsForHealthcareWorker,
  getPatientQuestionnaires,
  getExpandedQuestionnaire,
  getPatientData,
  getPatient,
  createPatient,
  createQuestionnaire,
  getAllPatientData,
};
