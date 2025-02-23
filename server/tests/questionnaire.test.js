require("dotenv").config();
const request = require("supertest");

let testPort; // Store test server port
const { startTestServer, stopTestServer } = require("../utils/testServer");
const { generateTestToken } = require("../utils/generateTestToken");
let appInstance;
beforeAll(async () => {
    testPort = await startTestServer();
    appInstance = `http://localhost:${testPort}`;
});

afterAll(async () => {
    await stopTestServer();
});

const healthCareWorker = {
    username: "harrison",
    role: "HealthcareWorker"
};

const workerToken = generateTestToken(healthCareWorker);

console.log("Generated worker token: ", workerToken);
console.log("Decoded Test Token:", require("jsonwebtoken").decode(workerToken));


describe("Questionnaire Response API Tests", () => {

    it("should submit a questionnaire response successfully", async () => {
        const response = await request(appInstance)
        .post("/api/patient-data/questionnaires")
        .set("Authorization", `Bearer ${workerToken}`)
        .send({
            healthCardNo: "9999",
            visionLoss: "Yes",
            visionLossEye: "left",
            visionLossOnset: "gradual",
            visionLossPain: "No",
            visionLossDuration: "5+",
            redness: "Yes",
            rednessEye: "left",
            rednessOnset: "sudden",
            rednessPain: "Yes",
            rednessDuration: "1-4",
            watering: "No",
            wateringEye: '',
            wateringOnset: '',
            wateringPain: '',
            wateringDuration: '',
            wateringType: '',
            itching: "No",
            itchingEye: '',
            itchingDuration:'',
            pain: "Yes",
            painEye: "both",
            painOnset:"sudden",
            painDuration: "<1",
            HTN: "No",
            DM: "No",
            heartDisease: "No",
            allergyDrops: "No",
            allergyTablets: "No",
            allergySeasonal: "No",
            contactLenses: "No",
            contactLensesLength: null,
            contactLensesFrequency: "",
            surgery: 'Yes',
            lasers: "Yes"
        });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("message", "Successfully submitted questionnaire.");
    });

    it("should return 400 if required fields are missing", async () => {
        const response = await request(appInstance)
        .post("/api/patient-data/questionnaires")
        .set("Authorization", `Bearer ${workerToken}`)
        .send({
            healthCardNo: "",
            visionLoss: "Yes",
            visionLossEye: "left",
            visionLossOnset: "gradual",
            visionLossPain: "No",
            visionLossDuration: "5+",
            redness: "",
            rednessEye: "",
            rednessOnset: "",
            rednessPain: "",
            rednessDuration: "",
            watering: "No",
            wateringEye: '',
            wateringOnset: '',
            wateringPain: '',
            wateringDuration: '',
            wateringType: '',
            itching: "",
            itchingEye: '',
            itchingDuration:'',
            pain: "Yes",
            painEye: "both",
            painOnset:"sudden",
            painDuration: "<1",
            HTN: "No",
            DM: "No",
            heartDisease: "No",
            allergyDrops: "No",
            allergyTablets: "No",
            allergySeasonal: "No",
            contactLenses: "No",
            contactLensesLength: null,
            contactLensesFrequency: "",
            surgery: 'Yes',
            lasers: ""
        })
        console.log("Response: ", response);
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty("message", "Missing required fields");
    })
})