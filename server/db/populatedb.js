const pool = require("./db");

// Sample data
const healthcamps = [
  ["Village A", 34.05, -118.25],
  ["Village B", 36.16, -115.15],
];

const healthcareworkers = [
  ["doctor1", "password123", "Ophthalmology", "doctor1@example.com"],
  ["nurse1", "password456", "General", "nurse1@example.com"],
];

const patients = [
  [
    "doctor1",
    "John Doe",
    "English",
    "123 Main St",
    "1985-06-15",
    175.5,
    70.2,
    "1234567890",
    "john@example.com",
    "Male",
    "Jane Doe",
    "9876543210",
  ],
  [
    "nurse1",
    "Jane Smith",
    "Spanish",
    "456 Elm St",
    "1990-08-20",
    162.3,
    60.1,
    "2345678901",
    "jane@example.com",
    "Female",
    "John Smith",
    "8765432109",
  ],
];

const questionnaireResponses = [
  [
    "John Doe", // patient (to be replaced with healthcardno)
    "doctor1", // submittedby
    true, // lossofvision
    "right", // eyewithloss (must be lowercase)
    "sudden", // lossofvisiononset (valid onset enum)
    true, // lossofvisionpain
    "2-5", // lossofvisionduration (valid duration_years enum)
    true, // redness
    "left", // eyewithredness
    "gradual", // rednessonset
    false, // rednesspain
    "1-4", // rednessduration (valid duration_weeks enum)
    false, // watering
    null, // eyewithwatering (null because watering is false)
    null, // wateringonset
    null, // wateringpain
    null, // wateringduration
    null, // wateringdischarge
    true, // itching
    "right", // eyewithitching
    "4+", // itchingduration (valid duration_weeks enum)
    true, // pain
    "left", // eyewithpain
    "gradual", // painonset
    "1-4", // painduration (valid duration_weeks enum)
    true, // hypertension
    false, // diabetesmellitus
    false, // heartdisease
    false, // dropallergy
    false, // tabletallergy
    true, // seasonalallergy
    true, // contactlenses
    5, // contactlensesduration (valid when contactlenses is true)
    "daily", // contactlensesfrequency (valid contact_lens_frequency enum)
    false, // cataractorinjury
    false, // retinallasers
  ],
  [
    "Jane Smith", // patient (to be replaced with healthcardno)
    "nurse1", // submittedby
    false, // lossofvision
    null, // eyewithloss (null because lossofvision is false)
    null, // lossofvisiononset
    null, // lossofvisionpain
    null, // lossofvisionduration
    false, // redness
    null, // eyewithredness (null because redness is false)
    null, // rednessonset
    null, // rednesspain
    null, // rednessduration
    true, // watering
    "left", // eyewithwatering
    "gradual", // wateringonset
    false, // wateringpain
    "1-4", // wateringduration (valid duration_weeks enum)
    "clear", // wateringdischarge (valid discharge_type enum)
    true, // itching
    "right", // eyewithitching
    "<1", // itchingduration (valid duration_weeks enum)
    false, // pain
    null, // eyewithpain
    null, // painonset
    null, // painduration
    true, // hypertension
    false, // diabetesmellitus
    true, // heartdisease
    false, // dropallergy
    false, // tabletallergy
    false, // seasonalallergy
    false, // contactlenses
    null, // contactlensesduration (null because contactlenses is false)
    null, // contactlensesfrequency
    false, // cataractorinjury
    false, // retinallasers
  ],
];

// Function to insert data using transactions
async function insertData() {
  const client = await pool.connect(); // Get a client from the pool

  try {
    await client.query("BEGIN"); // Start transaction

    // Insert healthcamps
    const healthcampResults = await Promise.all(
      healthcamps.map(async ([village, latitude, longitude]) => {
        const res = await client.query(
          "INSERT INTO healthcamp (village, latitude, longitude) VALUES ($1, $2, $3) RETURNING campid",
          [village, latitude, longitude]
        );
        return { village, campid: res.rows[0].campid };
      })
    );

    // Insert healthcareworkers
    await Promise.all(
      healthcareworkers.map(([username, password, department, email]) => {
        return client.query(
          "INSERT INTO healthcareworker (username, password, department, email) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING",
          [username, password, department, email]
        );
      })
    );

    // Fetch healthcareworker usernames
    const workerResults = await client.query(
      "SELECT username FROM healthcareworker"
    );
    const healthcareworkerIds = workerResults.rows.map((row) => row.username);

    // Map healthcamp names to their IDs
    const healthcampLookup = {};
    for (const { village, campid } of healthcampResults) {
      healthcampLookup[village] = campid;
    }

    // Insert patients
    const patientRecords = [];
    for (const patient of patients) {
      const [
        registeredby,
        fullname,
        language,
        homelocation,
        dateofbirth,
        height,
        weight,
        phonenumber,
        email,
        gender,
        relativecontactname,
        relativecontactphone,
      ] = patient;

      if (!healthcareworkerIds.includes(registeredby)) {
        throw new Error(`Healthcare worker '${registeredby}' not found.`);
      }

      const healthcamp =
        Object.values(healthcampLookup)[
          Math.floor(Math.random() * healthcampResults.length)
        ];

      const res = await client.query(
        `INSERT INTO patient 
        (registeredby, healthcardno, fullname, language, homelocation, dateofbirth, height, weight, healthcamp, phonenumber, email, gender, relativecontactname, relativecontactphone)
        VALUES ($1, gen_random_uuid(), $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING healthcardno`,
        [
          registeredby,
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

      patientRecords.push({ fullname, healthcardno: res.rows[0].healthcardno });
    }

    // Fetch patient healthcardnos after insertion
    const patientLookup = {};
    for (const { fullname, healthcardno } of patientRecords) {
      patientLookup[fullname] = healthcardno;
    }

    // Insert questionnaire responses
    await Promise.all(
      questionnaireResponses.map(async (response) => {
        const [fullname, submittedby, ...rest] = response;

        if (!patientLookup[fullname]) {
          throw new Error(`Patient '${fullname}' not found.`);
        }
        if (!healthcareworkerIds.includes(submittedby)) {
          throw new Error(`Healthcare worker '${submittedby}' not found.`);
        }

        await client.query(
          `INSERT INTO questionnaireresponse
          (patient, submittedby, lossofvision, eyewithloss, lossofvisiononset, lossofvisionpain, lossofvisionduration, redness, eyewithredness, rednessonset, rednesspain, rednessduration, watering, eyewithwatering, wateringonset, wateringpain, wateringduration, wateringdischarge, itching, eyewithitching, itchingduration, pain, eyewithpain, painonset, painduration, hypertension, diabetesmellitus, heartdisease, dropallergy, tabletallergy, seasonalallergy, contactlenses, contactlensesduration, contactlensesfrequency, cataractorinjury, retinallasers)
          VALUES 
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36)`,
          [patientLookup[fullname], submittedby, ...rest]
        );
      })
    );

    await client.query("COMMIT"); // Commit transaction if all queries succeed
    console.log("Data inserted successfully!");
  } catch (err) {
    await client.query("ROLLBACK"); // Rollback on any error
    console.error("Error inserting data, rolling back transaction:", err);
  } finally {
    client.release(); // Release client back to pool
  }
}

// Run the function
insertData();
