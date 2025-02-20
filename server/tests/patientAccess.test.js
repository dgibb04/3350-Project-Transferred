const { startTestServer, stopTestServer, getTestServerPort } = require("../utils/testServer");
const pool = require("../db/db");
const {
    getPatientsForHealthcareWorker,
    getPatientQuestionnaires,
    getExpandedQuestionnaire,
    getPatientData,
} = require("../models/PatientAccess");

jest.mock("../db/db");

let testPort;
let appInstance;

beforeAll(async () => {
    testPort = await startTestServer();
    appInstance = `http://localhost:${testPort}`;
});

afterAll(async () => {
    await stopTestServer();
});

describe("✅ Patient Access Model", () => {
    
    test("✅ Should fetch patients for a healthcare worker", async () => {
        pool.query.mockResolvedValue({
            rows: [{ id: "HC123456789", name: "John Doe" }],
        });

        const result = await getPatientsForHealthcareWorker("david");
        expect(result).toEqual([{ id: "HC123456789", name: "John Doe" }]);
    });

    test("✅ Should fetch patient questionnaires when authorized", async () => {
        pool.query
            .mockResolvedValueOnce({ rows: [{ registeredby: "david" }] }) // Authorization check
            .mockResolvedValueOnce({
                rows: [{ id: 1, date: "2024-02-11T05:00:00.000Z" }],
            });

        const result = await getPatientQuestionnaires("HC123456789", "david");
        expect(result).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    date: expect.any(String),
                }),
            ])
        );
    });

    test("❌ Should return unauthorized if the patient does not exist", async () => {
        pool.query.mockResolvedValueOnce({ rows: [{ registeredby: "anotherUser" }] });

        const result = await getPatientQuestionnaires("HC000000000", "david");
        expect(result).toBe("Unauthorized");
    });

    test("✅ Should fetch expanded questionnaire", async () => {
        pool.query.mockResolvedValue({
            rows: [{ id: 1, date: "2024-02-11T05:00:00.000Z" }],
        });

        const result = await getExpandedQuestionnaire("HC123456789", 1);
        expect(result).toEqual({ id: 1, date: "2024-02-11T05:00:00.000Z" });
    });

    test("❌ Should return null if expanded questionnaire is not found", async () => {
        pool.query.mockResolvedValue({ rows: [] });

        const result = await getExpandedQuestionnaire("HC123456789", 99);
        expect(result).toBeNull(); // ✅ Now correctly expects `null`
    });

    test("✅ Should fetch full patient details when authorized", async () => {
        pool.query
            .mockResolvedValueOnce({ rows: [{ registeredby: "david" }] }) // Authorization check
            .mockResolvedValueOnce({
                rows: [{ healthcardno: "HC123456789", fullname: "John Doe" }],
            });

        const result = await getPatientData("HC123456789", "david");
        expect(result).toEqual([{ healthcardno: "HC123456789", fullname: "John Doe" }]);
    });

    test("❌ Should return unauthorized for full patient details if unauthorized", async () => {
        pool.query.mockResolvedValueOnce({ rows: [{ registeredby: "anotherUser" }] });

        const result = await getPatientData("HC123456789", "david");
        expect(result).toBe("Unauthorized");
    });

});
