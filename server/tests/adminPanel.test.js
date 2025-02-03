require("dotenv").config();
const request = require("supertest");

let server; // Store server instance
let app;    // Store app instance

const { generateTestToken } = require("../utils/generateTestToken");

beforeAll((done) => {
  jest.resetModules(); // Reset modules to avoid conflicts
  app = require("../server"); // Dynamically import the server
  server = app.listen(5001, () => { // Start test server on a different port
    console.log("✅ Test Server started on port 5001");
    done();
  });
});

afterAll((done) => {
  if (server) {
    server.close(() => {
      console.log("✅ Test Server closed");
      done();
    });
  } else {
    console.warn("⚠️ No server instance to close.");
    done();
  }
});


// const app = require("../server")

// const { generateTestToken } = require("../utils/generateTestToken");

const adminUser = {
    username: "admin",
    role: "Administrator"
};

const adminToken = generateTestToken(adminUser);

describe("Admin Panel Functionality", () => {

    // Successfully register an administrator

    it("should register a new administrator", async () => {
        const res = await request(server)
            .post("/api/admin")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                username: "newAdmin7",
                email: "newAdmin7@example.com",
                password: "StrongPassword123"
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("message", "Administrator registered successfully");
        expect(res.body.user).toHaveProperty("username", "newAdmin7");
    });

    // Successfully register a new healthcare worker

    it("should register a new healthcare worker", async () => {
        const res = await request(server)
            .post("/api/health-worker")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                username: "newHealthWorker7",
                email: "healthWorker7@example.com",
                password: "SecurePass123",
            });
        
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("message", "HealthcareWorker registered successfully");
        expect(res.body.user).toHaveProperty("username", "newHealthWorker7");
    });

    // Successfully register a new data analyst

    it("should register a new data analyst", async () => {
        const res = await request(server)
            .post("/api/data-analyst")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                username: "newDataAnalyst7",
                email: "dataAnalyst7@example.com",
                password: "StrongPass456",
            });
        
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("message", "DataAnalyst registered successfully");
        expect(res.body.user).toHaveProperty("username", "newDataAnalyst7");
    });

    // Prevent unauthorized user from registering a new user

    it("should not allow a non-admin to register a user", async () => {
        const nonAdminToken = generateTestToken({ username: "nonAdmin", role: "HealthcareWorker" });

        const res = await request(server)
            .post("/api/admin")
            .set("Authorization", `Bearer ${nonAdminToken}`)
            .send({
                username: "unauthorizedUser7",
                password: "TestPass123",
                email: "unauthorized7@example.com"
            });

        expect([401,403]).toContain(res.status);

        const expectedMessage = res.status === 401 ? "Unauthorized" : "Forbidden: Insufficient privileges";

        expect(res.body).toHaveProperty("message", expectedMessage);

    });

    // Prevent registration with missing fields

    it("should not register a user with missing fields", async () => {

        const res = await request(server)
          .post("/api/health-worker")
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            username: "", // Missing username
            email: "invalid7@example.com",
            password: "TestPassword123",
          });
    
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty("message", "All fields are required.");

      });

})