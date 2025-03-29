const bcrypt = require("bcryptjs");

const {
  getPatientsForHealthcareWorker,
  getPatientQuestionnaires,
  getExpandedQuestionnaire,
  getPatientData,
  getPatient,
  createPatient,
  createQuestionnaire,
  getAllPatientData,
} = require("../models/PatientAccess");
const {
  validateRequiredFields,
} = require("../middlewares/validateRequiredFields");
const { insertFacialEmbedding } = require("../models/FacialEmbedding");
const { getFaceEmbeddingFromBase64 } = require("../utils/faceRecognition");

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
    const responses = await getPatientQuestionnaires(
      healthcardno,
      req.user.username
    );

    if (responses === null) {
      return res.status(404).json({ message: "Patient not found" });
    }
    if (!responses.length) {
      return res
        .status(404)
        .json({ message: "No questionnaire responses found" });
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
    const questionnaire = await getExpandedQuestionnaire(
      healthcardno,
      questionnaireId
    );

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
    const { healthcardno } = req.params;

    // Fetch the patient
    const patient = await getPatientData(healthcardno, req.user.username);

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
      facialRecognition,
    } = req.body;

    console.log("Received Request Body: ", req.body);

    const registeredBy = req.user.username;

    // Input valdiation for required fields
    // healthCardNo, registeredBy, fullName,dateOfBirth,healthCamp
    // handled in middleware now (see router file)

    const patientExists = await getPatient(healthCardNo);

    if (patientExists && patientExists.rows.length > 0) {
      return res.status(400).json({ message: "Patient already registered." });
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
      weight,
    );

    // if image provided, process it for embeddings and insert it into DB
    if (facialRecognition) {
      const embedding = await getFaceEmbeddingFromBase64(facialRecognition);
      if (!embedding || embedding.length != 128) {
        return res.status(400).json({message: 'Could not extract facial embeddings.'});
      }

      await insertFacialEmbedding(healthCardNo, embedding);
    }

    res
      .status(201)
      .json({ message: "Successfully registered patient.", newPatient });
  } catch (error) {
    return next(error);
  }
};

const submitQuestionnaire = async (req, res, next) => {
  try {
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
      lasers,
    } = req.body;

    const submittedBy = req.user.username;

    // Convert yes/no responses to boolean
    const convertToBoolean = (response) => response == "Yes";

    visionLoss = convertToBoolean(visionLoss);
    visionLossPain = convertToBoolean(visionLossPain);
    redness = convertToBoolean(redness);
    rednessPain = convertToBoolean(rednessPain);
    watering = convertToBoolean(watering);
    wateringPain = convertToBoolean(wateringPain);
    itching = convertToBoolean(itching);
    pain = convertToBoolean(pain);
    HTN = convertToBoolean(HTN);
    DM = convertToBoolean(DM);
    heartDisease = convertToBoolean(heartDisease);
    allergyDrops = convertToBoolean(allergyDrops);
    allergyTablets = convertToBoolean(allergyTablets);
    allergySeasonal = convertToBoolean(allergySeasonal);
    contactLenses = convertToBoolean(contactLenses);
    surgery = convertToBoolean(surgery);
    lasers = convertToBoolean(lasers);

    const email = "";
    const patientExists = await getPatient(healthCardNo, email);

    if (patientExists.rows.length == 0) {
      return res
        .status(404)
        .json({ message: "Patient health card number is invalid." });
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

    res.status(201).json({
      message: "Successfully submitted questionnaire.",
      newQuestionnaire,
    });
  } catch (error) {
    return next(error);
  }
};

const getAllHomeLocations = async (req, res, next) => {
  try {
    const { camp } = req.query;
    const patientData = await getAllPatientData();
    if (!patientData || patientData.length == 0) {
      return res.status(404).json({ error: "No patient data found" });
    }

    let filteredData = patientData;
    if (camp) {
      filteredData = patientData.filter(
        ({ healthcamp }) => healthcamp.toString() === camp
      );
    }

    // Extract unique home locations from the filtered patients
    const uniqueHomeLocations = Array.from(
      new Set(filteredData.map(({ homelocation }) => homelocation))
    ).map((homelocation) => ({ homelocation }));

    res.status(200).json(uniqueHomeLocations);
  } catch (error) {
    console.error("Error fetching home locations: ", error);
    res.status(500).json({ message: "Database error" });
  }
};

// function to get aggregated patient data
const getAggregatedPatientData = async (req, res, next) => {
  try {
    const patientData = await getAllPatientData();
    if (!patientData || patientData.length == 0) {
      return res.status(404).json({ error: "No patient data found" });
    }

    // Apply filters if provided in request
    const {
      minAge,
      maxAge,
      minHeight,
      maxHeight,
      minWeight,
      maxWeight,
      gender,
      homeLocation,
      camp,
      startDate,
      endDate,
    } = req.query;

    let filteredData = patientData;
    if (minAge)
      filteredData = filteredData.filter((p) => p.age >= parseInt(minAge));

    if (maxAge)
      filteredData = filteredData.filter((p) => p.age <= parseInt(maxAge));

    if (minHeight)
      filteredData = filteredData.filter(
        (p) => p.height >= parseFloat(minHeight)
      );
    if (maxHeight)
      filteredData = filteredData.filter(
        (p) => p.height <= parseFloat(maxHeight)
      );
    if (minWeight)
      filteredData = filteredData.filter(
        (p) => p.weight >= parseFloat(minWeight)
      );
    if (maxWeight)
      filteredData = filteredData.filter(
        (p) => p.weight <= parseFloat(maxWeight)
      );
    if (gender)
      filteredData = filteredData.filter(
        (p) => p.gender.toLowerCase() === gender.toLowerCase()
      );
    if (homeLocation)
      filteredData = filteredData.filter(
        (p) => p.homelocation.toLowerCase() === homeLocation.toLowerCase()
      );
    if (camp) filteredData = filteredData.filter((p) => p.healthcamp == camp); // make sure the camp provided is the campid
    if (startDate) {
      filteredData = filteredData.filter(
        (p) => new Date(p.createdat) >= new Date(startDate)
      );
    }
    if (endDate) {
      filteredData = filteredData.filter(
        (p) => new Date(p.createdat) <= new Date(endDate)
      );
    }

    const totalPatients = filteredData.length;

    if (totalPatients === 0) {
      return res.status(404).json({
        message: "No matching records found based on filters.",
      });
    }

    // Aggregate response data
    const aggregateCounts = {};

    const booleanFields = [
      "lossofvision",
      "lossofvisionpain",
      "redness",
      "rednesspain",
      "watering",
      "itching",
      "wateringpain",
      "pain",
      "hypertension",
      "diabetesmellitus",
      "heartdisease",
      "dropallergy",
      "tabletallergy",
      "seasonalallergy",
      "contactlenses",
      "cataractorinjury",
      "retinallasers",
    ];
    const categoricalFields = [
      "eyewithloss",
      "lossofvisiononset",
      "lossofvisionduration",
      "eyewithredness",
      "rednessonset",
      "rednessduration",
      "eyewithwatering",
      "wateringonset",
      "wateringduration",
      "wateringdischarge",
      "eyewithitching",
      "itchingduration",
      "eyewithpain",
      "painonset",
      "painduration",
      "contactlensesduration",
      "contactlensesfrequency",
    ];

    // Initialize count storage
    Object.keys(filteredData[0]).forEach((field) => {
      if (booleanFields.includes(field)) {
        aggregateCounts[field] = { yes: 0, no: 0 };
      } else if (categoricalFields.includes(field)) {
        aggregateCounts[field] = {};
      }
    });

    // Count occurrences in the filtered dataset
    filteredData.forEach((patient) => {
      // Process boolean fields
      booleanFields.forEach((field) => {
        aggregateCounts[field][patient[field] ? "yes" : "no"]++;
      });

      // Process categorical fields
      categoricalFields.forEach((field) => {
        if (patient[field]) {
          aggregateCounts[field][patient[field]] =
            (aggregateCounts[field][patient[field]] || 0) + 1;
        }
      });
    });
    // Convert counts to percentages
    const aggregatedData = {};
    Object.keys(aggregateCounts).forEach((field) => {
      if (typeof aggregateCounts[field] === "object") {
        aggregatedData[field] = {};
        Object.keys(aggregateCounts[field]).forEach((option) => {
          aggregatedData[field][option] = {
            count: aggregateCounts[field][option],
            percentage:
              ((aggregateCounts[field][option] / totalPatients) * 100).toFixed(
                2
              ) + "%",
          };
        });
      }
    });

    return res.status(200).json({
      totalPatients,
      aggregatedData,
    });
  } catch (err) {
    res.status(500).json({ error: `Internal Server Error: ${err}` });
  }
};

module.exports = {
  fetchPatientsForHealthcareWorker,
  fetchPatientQuestionnaires,
  fetchExpandedQuestionnaire,
  fetchPatientData,
  registerPatient,
  submitQuestionnaire,
  getAggregatedPatientData,
  getAllHomeLocations,
};
