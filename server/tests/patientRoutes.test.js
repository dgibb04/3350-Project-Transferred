const request = require("supertest");
const { startTestServer, stopTestServer, getTestServerPort } = require("../utils/testServer");
const { generateTestToken } = require("../utils/generateTestToken");

let testPort;
let appInstance;

const hcUser = {
    username: "david",
    role: "HealthcareWorker"
};

const hcUserToken = generateTestToken(hcUser);

beforeAll(async () => {
    testPort = await startTestServer();
    appInstance = `http://localhost:${testPort}`;
});

afterAll(async () => {
    await stopTestServer();
});

describe("✅ Patient Routes", () => {
    
    test("✅ GET /api/patient-data/patients should return a list of patients", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/patients")
            .set("Authorization", `Bearer ${hcUserToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(String),
                    name: expect.any(String),
                }),
            ])
        ); // Allow extra patient data
    });

    test("✅ GET /api/patient-data/questionnaires/:healthcardno should return patient questionnaires", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/questionnaires/HC123456789")
            .set("Authorization", `Bearer ${hcUserToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    date: expect.any(String), // Expect date format
                }),
            ])
        ); // ✅ Now matches correct API response format
    });

    test("❌ GET /api/patient-data/questionnaires/:healthcardno should return 403 if unauthorized", async () => {
        const unauthorizedToken = generateTestToken({ username: "unauthorizedUser", role: "User" });

        const res = await request(appInstance)
            .get("/api/patient-data/questionnaires/HC123456789")
            .set("Authorization", `Bearer ${unauthorizedToken}`);

        expect([401, 403]).toContain(res.statusCode);
        expect(res.body).toHaveProperty("message", expect.stringMatching(/Unauthorized|Forbidden/));
    });

});
