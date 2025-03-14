const pool = require("./db");
const { faker } = require("@faker-js/faker");
const fs = require("fs");
const { point, booleanPointInPolygon } = require("@turf/turf");

// Load India GeoJSON data
const indiaGeoJSON = JSON.parse(fs.readFileSync("db/india.geojson", "utf8"));

// Function to generate random health camps
function generateHealthCamps(count) {
  const indiaBounds = {
    latMin: 8.4,
    latMax: 37.6,
    lonMin: 68.7,
    lonMax: 97.25,
  };

  function isInIndia(lat, lon) {
    const pt = point([lon, lat]);
    return indiaGeoJSON.features.some(feature => booleanPointInPolygon(pt, feature));
  }

  return Array.from({ length: count }, () => {
    let latitude, longitude;
    do {
      latitude = faker.number.float({ min: indiaBounds.latMin, max: indiaBounds.latMax, precision: 0.0001 });
      longitude = faker.number.float({ min: indiaBounds.lonMin, max: indiaBounds.lonMax, precision: 0.0001 });
    } while (!isInIndia(latitude, longitude));

    return [
      faker.location.city(),
      latitude,
      longitude,
    ];
  });
}

// Function to generate random healthcare workers
function generateHealthcareWorkers(count) {
  const usernames = new Set();
  const emails = new Set();

  return Array.from({ length: count }, () => {
    let username;
    let email;

    // Ensure uniqueness for username and email
    do {
      username = faker.internet.username();
    } while (usernames.has(username));

    do {
      email = faker.internet.email();
    } while (emails.has(email));

    usernames.add(username); // Add to set to prevent duplicates
    emails.add(email);

    return [
      username,
      faker.internet.password(),
      faker.helpers.arrayElement(["Ophthalmology", "General", "Cardiology"]),
      email,
    ];
  });
}

// Function to generate random patients
function generatePatients(healthcareWorkerUsernames, healthCampIds, count) {
  const emails = new Set();
  const phoneNumbers = new Set();
  const healthcards = new Set();

  return Array.from({ length: count }, () => {
    let email;
    let phoneNumber;
    let healthcardno;

    // Ensure unique email
    do {
      email = faker.internet.email();
    } while (emails.has(email));
    emails.add(email);

    // Ensure unique phone number
    do {
      phoneNumber = faker.phone.number();
    } while (phoneNumbers.has(phoneNumber));
    phoneNumbers.add(phoneNumber);

    // Ensure unique health card number (UUID)
    do {
      healthcardno = faker.string.uuid();
    } while (healthcards.has(healthcardno));
    healthcards.add(healthcardno);

    return [
      faker.helpers.arrayElement(healthcareWorkerUsernames), // Random healthcare worker
      healthcardno,
      faker.person.fullName(),
      faker.helpers.arrayElement(["English", "Spanish", "French"]),
      faker.location.streetAddress(),
      faker.date
        .birthdate({ min: 18, max: 90, mode: "age" })
        .toISOString()
        .split("T")[0],
      faker.number.float({ min: 150, max: 200, precision: 0.1 }), // height
      faker.number.float({ min: 50, max: 100, precision: 0.1 }), // weight
      faker.helpers.arrayElement(healthCampIds), // Assign a valid health camp ID
      phoneNumber,
      email,
      faker.helpers.arrayElement(["Male", "Female"]),
      faker.person.fullName(), // Relative contact name
      faker.phone.number(), // Relative contact phone
    ];
  });
}

// Function to generate random questionnaire responses
function generateQuestionnaireResponses(
  healthCardNos,
  healthcareWorkerUsernames,
  count
) {
  return Array.from({ length: count }, () => {
    const patient = faker.helpers.arrayElement(healthCardNos); // Get healthcardno
    const submittedBy = faker.helpers.arrayElement(healthcareWorkerUsernames); // Get healthcare worker

    const lossofvision = faker.datatype.boolean();
    const redness = faker.datatype.boolean();
    const watering = faker.datatype.boolean();
    const itching = faker.datatype.boolean();
    const pain = faker.datatype.boolean();
    const contactlenses = faker.datatype.boolean();

    return [
      patient,
      submittedBy,
      lossofvision,
      lossofvision
        ? faker.helpers.arrayElement(["left", "right", "both"])
        : null,
      lossofvision ? faker.helpers.arrayElement(["sudden", "gradual"]) : null,
      lossofvision ? faker.datatype.boolean() : null,
      lossofvision ? faker.helpers.arrayElement(["<2", "2-5", "5+"]) : null,
      redness,
      redness ? faker.helpers.arrayElement(["left", "right", "both"]) : null,
      redness ? faker.helpers.arrayElement(["sudden", "gradual"]) : null,
      redness ? faker.datatype.boolean() : null,
      redness ? faker.helpers.arrayElement(["<1", "1-4", "4+"]) : null,
      watering,
      watering ? faker.helpers.arrayElement(["left", "right", "both"]) : null,
      watering ? faker.helpers.arrayElement(["sudden", "gradual"]) : null,
      watering ? faker.datatype.boolean() : null,
      watering ? faker.helpers.arrayElement(["<1", "1-4", "4+"]) : null,
      watering ? faker.helpers.arrayElement(["clear", "sticky"]) : null,
      itching,
      itching ? faker.helpers.arrayElement(["left", "right", "both"]) : null,
      itching ? faker.helpers.arrayElement(["<1", "1-4", "4+"]) : null,
      pain,
      pain ? faker.helpers.arrayElement(["left", "right", "both"]) : null,
      pain ? faker.helpers.arrayElement(["sudden", "gradual"]) : null,
      pain ? faker.helpers.arrayElement(["<1", "1-4", "4+"]) : null,
      faker.datatype.boolean(), // hypertension
      faker.datatype.boolean(), // diabetesmellitus
      faker.datatype.boolean(), // heartdisease
      faker.datatype.boolean(), // dropallergy
      faker.datatype.boolean(), // tabletallergy
      faker.datatype.boolean(), // seasonalallergy
      contactlenses,
      contactlenses ? faker.number.int({ min: 1, max: 10 }) : null, // Ensure NULL if false
      contactlenses ? faker.helpers.arrayElement(["daily", "non-daily"]) : null,
      faker.datatype.boolean(), // cataractorinjury
      faker.datatype.boolean(), // retinallasers
    ];
  });
}

// Function to insert data using transactions
async function insertData() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const healthCamps = generateHealthCamps(50);

    // Insert healthcamps
    const healthCampIds = await Promise.all(
      healthCamps.map(async ([village, latitude, longitude]) => {
        const res = await client.query(
          "INSERT INTO healthcamp (village, latitude, longitude) VALUES ($1, $2, $3) RETURNING campid",
          [village, latitude, longitude]
        );
        return res.rows[0].campid;
      })
    );

    const healthcareWorkers = generateHealthcareWorkers(10);

    // Insert healthcareworkers
    const healthcareWorkerUsernames = await Promise.all(
      healthcareWorkers.map(async ([username, password, department, email]) => {
        const res = await client.query(
          "INSERT INTO healthcareworker (username, password, department, email) VALUES ($1, $2, $3, $4) RETURNING username",
          [username, password, department, email]
        );
        return res.rows[0].username;
      })
    );

    const patients = generatePatients(
      healthcareWorkerUsernames,
      healthCampIds,
      100
    );

    // Insert patients
    const healthCardNos = await Promise.all(
      patients.map(async (patient) => {
        const [
          registeredby,
          healthcardno,
          fullname,
          language,
          homelocation,
          dateofbirth,
          height,
          weight,
          healthcamp,
          phonenumber,
          email,
          gender,
          relativecontactname,
          relativecontactphone,
        ] = patient;

        const res = await client.query(
          `INSERT INTO patient 
          (registeredby, healthcardno, fullname, language, homelocation, dateofbirth, height, weight, healthcamp, phonenumber, email, gender, relativecontactname, relativecontactphone)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          RETURNING healthcardno`,
          [
            registeredby,
            healthcardno,
            fullname,
            language,
            homelocation,
            dateofbirth,
            height,
            weight,
            healthcamp,
            phonenumber,
            email,
            gender,
            relativecontactname,
            relativecontactphone,
          ]
        );

        return res.rows[0].healthcardno;
      })
    );

    const questionnaireResponses = generateQuestionnaireResponses(
      healthCardNos,
      healthcareWorkerUsernames,
      50
    );

    // Insert questionnaire responses
    await Promise.all(
      questionnaireResponses.map(async (response) => {
        const [patient, submittedby, ...rest] = response;

        await client.query(
          `INSERT INTO questionnaireresponse
          (patient, submittedby, lossofvision, eyewithloss, lossofvisiononset, lossofvisionpain, lossofvisionduration, redness, eyewithredness, rednessonset, rednesspain, rednessduration, watering, eyewithwatering, wateringonset, wateringpain, wateringduration, wateringdischarge, itching, eyewithitching, itchingduration, pain, eyewithpain, painonset, painduration, hypertension, diabetesmellitus, heartdisease, dropallergy, tabletallergy, seasonalallergy, contactlenses, contactlensesduration, contactlensesfrequency, cataractorinjury, retinallasers)
          VALUES 
          ($1, $2, ${rest.map((_, i) => `$${i + 3}`).join(", ")})`,
          [patient, submittedby, ...rest]
        );
      })
    );

    await client.query("COMMIT");
    console.log("Data inserted successfully!");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error inserting data:", err);
  } finally {
    await client.release();
  }
}

// Run the function
insertData();
