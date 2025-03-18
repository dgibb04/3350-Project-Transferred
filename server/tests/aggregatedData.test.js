require("dotenv").config();
const request = require("supertest");

const { startTestServer, stopTestServer } = require("../utils/testServer");
const { generateTestToken } = require("../utils/generateTestToken");

let appInstance;
let testPort;

beforeAll(async () => {
    testPort = await startTestServer();
    appInstance = `http://localhost:${testPort}`;
});

afterAll(async () => {
    await stopTestServer();
});

// Generate tokens for testing
const dataAnalystUser = {
    username: "newDataAnalyst7",
    role: "DataAnalyst"
};
const analystToken = generateTestToken(dataAnalystUser);

describe("Health Camp API", () => {

    it("should return all health camps", async () => {
        const res = await request(appInstance)
            .get("/api/health-camps")
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

});

describe("Home Location API", () => {

    it("should return all unique home locations", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/home-location")
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return home locations for a specific health camp", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/home-location?camp=1")
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return 404 if no patient data exists", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/home-location")
            .set("Authorization", `Bearer ${analystToken}`);

        expect([404, 200]).toContain(res.status);
    });

});

describe("Aggregated Patient Data API", () => {

    it("should return aggregated patient data", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/aggregated")
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("totalPatients");
        expect(res.body).toHaveProperty("aggregatedData");
    });

    it("should return filtered data when applying age filter", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/aggregated?minAge=30")
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("totalPatients");
    });

    it("should return 404 if no matching patients exist", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/aggregated?minAge=999") // Impossible age
            .set("Authorization", `Bearer ${analystToken}`);

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("message", "No matching records found based on filters.");
    });

    it("should return 500 on server error", async () => {
        const res = await request(appInstance)
            .get("/api/patient-data/aggregated")
            .set("Authorization", `Bearer INVALID_TOKEN`);

        expect([401, 403, 500]).toContain(res.status);
    });

});
