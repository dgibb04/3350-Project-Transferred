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

describe("Patient Registration API Tests", () => {

    it("should register a patient successfully", async () => {
        const response = await request(appInstance)
        .post("/api/patient-data/patients")
        .set("Authorization", `Bearer ${workerToken}`)
        .send({
            healthCardNo: "9999",
            fullName: "John Doe",
            dateOfBirth: "1990-05-14",
            phoneNumber: "123-456-9870",
            email: "johndoe9@example.com",
            gender: "male",
            homeLocation: "London",
            healthcamp: 2, // Health camp 2 must exist in the database or this test will not work!
            relativeContactName: "Harrison Belanger",
            relativeContactPhone: "111-444-7890",
            height: 183,
            weight: 170,
            language: "English"
        });

        console.log("Response Body: ", response.body)
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("message", "Successfully registered patient.");
    });

    it("should return 400 for missing required field (i.e. healthCardNo)", async () => {
        const response = await request(appInstance)
        .post("/api/patient-data/patients")
        .set("Authorization", `Bearer ${workerToken}`)
        .send({
            healthCardNo: "",
            fullName: "John Doe",
            dateOfBirth: "1990-05-14",
            phoneNumber: "123-456-3640",
            email: "",
            gender: "male",
            homeLocation: "London",
            healthcamp: 2, // Health camp 2 must exist in the database or this test will not work!
            relativeContactName: "Harrison Belanger",
            relativeContactPhone: "111-444-7890",
            height: 183,
            weight: 170,
            language: "English"
        });

        expect(response.status).toBe(400);
        console.log(response.body);
        expect(response.body).toHaveProperty("message", "Missing required fields");
    })
})

