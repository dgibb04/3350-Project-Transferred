const bcrypt = require('bcryptjs');

const { getPatientsForHealthcareWorker, getPatientQuestionnaires, getExpandedQuestionnaire,getPatientData, getPatient, createPatient, createQuestionnaire } = require("../models/PatientAccess");
const { validateRequiredFields } = require("../middlewares/validateRequiredFields");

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

    const { healthcardno, questionnaireId } = req.params;

    // Fetch the questionnaire
    const questionnaire = await getExpandedQuestionnaire(healthcardno, questionnaireId);

    if (!questionnaire) {
      return res.status(404).json({ message: "Questionnaire not found" });
    }

    res.status(200).json(questionnaire);
  } catch (err) {
    return next(err);
  }
};

// 🟢 Fetch a specific patients full details
const fetchPatientData = async (req, res, next) => {
    try {
  
      const {healthcardno} = req.params;
  
      // Fetch the patient
      const patient = await getPatientData(healthcardno, req.user.username );
  
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
  
      res.status(200).json(patient);
    } catch (err) {
      return next(err);
    }
  };

const registerPatient = async (req, res, next) => {

  try {
    console.log("Raw request body received:", req.body);

    const {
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
    } = req.body;
    
    const registeredBy = req.user.username;
    console.log(`Registered By: ${registeredBy}`);

    // Input valdiation for required fields
    // healthCardNo, registeredBy, fullName,dateOfBirth,healthCamp
    // handled in middleware now (see router file)

    const patientExists = await getPatient(healthCardNo);
    console.log(patientExists);

    if (patientExists && patientExists.rows.length > 0) {
      return res.status(400).json({message: "Patient already registered."});
    }

    const newPatient = await createPatient(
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
    );
    res.status(201).json({message: "Successfully registered patient.", newPatient});

  } catch (error) {
    return next(error)
  }
}

const submitQuestionnaire = async (req, res, next) => {
  try {
    console.log("Raw request body received:", req.body);

    let {
      healthCardNo,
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
    } = req.body;
    
    const submittedBy = req.user.username;
    console.log(`Submitted By: ${submittedBy}`);

    // Convert yes/no responses to boolean
    const convertToBoolean = (response) => response == 'Yes';

    visionLoss = convertToBoolean(visionLoss)
    visionLossPain = convertToBoolean(visionLossPain)
    redness = convertToBoolean(redness)
    rednessPain = convertToBoolean(rednessPain)
    watering = convertToBoolean(watering)
    wateringPain = convertToBoolean(wateringPain)
    itching = convertToBoolean(itching)
    pain = convertToBoolean(pain)
    HTN = convertToBoolean(HTN)
    DM = convertToBoolean(DM)
    heartDisease = convertToBoolean(heartDisease)
    allergyDrops = convertToBoolean(allergyDrops)
    allergyTablets = convertToBoolean(allergyTablets)
    allergySeasonal = convertToBoolean(allergySeasonal)
    contactLenses = convertToBoolean(contactLenses)
    surgery = convertToBoolean(surgery)
    lasers = convertToBoolean(lasers)

    const email = ""
    const patientExists = await getPatient(healthCardNo, email);
    console.log(patientExists);

    if (patientExists.rows.length == 0) {
      return res.status(404).json({message: "Patient health card number is invalid."});
    }

    // REPLACE THIS WITH QUESTIONNAIRE INSERT

    const newQuestionnaire = await createQuestionnaire(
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
    );

    res.status(201).json({message: "Successfully submitted questionnaire.", newQuestionnaire});

  } catch (error) {
    return next(error)
  }
}


module.exports = { fetchPatientsForHealthcareWorker, fetchPatientQuestionnaires, fetchExpandedQuestionnaire, fetchPatientData, registerPatient, submitQuestionnaire };
