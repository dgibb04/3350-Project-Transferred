const bcrypt = require("bcryptjs");
const { loginUser } = require("../controllers/userController");
const { findAdministratorByUsername } = require("../models/Administator");
const {
  findHealthcareWorkerByUsername,
} = require("../models/HealthcareWorker");
const { findDataAnalystByUsername } = require("../models/DataAnalyst");

// Mock environment variable for JWT secret
process.env.JWT_SECRET = "testsecret";

let mockAdminUser, mockHealthcareUser, mockAnalystUser;

beforeAll(async () => {
  mockAdminUser = {
    username: "adminUser",
    password: await bcrypt.hash("password123", 10),
  };

  mockHealthcareUser = {
    username: "healthcareUser",
    password: await bcrypt.hash("password123", 10),
  };

  mockAnalystUser = {
    username: "analystUser",
    password: await bcrypt.hash("password123", 10),
  };
});

// Mock functions for database calls
jest.mock("../models/Administator", () => ({
  findAdministratorByUsername: jest.fn(),
}));

jest.mock("../models/HealthcareWorker", () => ({
  findHealthcareWorkerByUsername: jest.fn(),
}));

jest.mock("../models/DataAnalyst", () => ({
  findDataAnalystByUsername: jest.fn(),
}));

describe("loginUser", () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  test("should return 400 if username or password is missing", async () => {
    req.body = { username: "adminUser" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Username and password are required",
    });
  });

  test("should return 404 if user is not found", async () => {
    findAdministratorByUsername.mockResolvedValue(null);
    findHealthcareWorkerByUsername.mockResolvedValue(null);
    findDataAnalystByUsername.mockResolvedValue(null);

    req.body = { username: "nonExistentUser", password: "password123" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
  });

  test("should return 401 if password is incorrect", async () => {
    findAdministratorByUsername.mockResolvedValue(mockAdminUser);
    req.body = { username: "adminUser", password: "wrongPassword" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
  });

  test("should return 200 and a JWT token for a successful admin login", async () => {
    findAdministratorByUsername.mockResolvedValue(mockAdminUser);
    req.body = { username: "adminUser", password: "password123" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Login successful",
        token: expect.any(String),
      })
    );
  });

  test("should return 200 and a JWT token for a successful healthcare worker login", async () => {
    findAdministratorByUsername.mockResolvedValue(null);
    findHealthcareWorkerByUsername.mockResolvedValue(mockHealthcareUser);
    req.body = { username: "healthcareUser", password: "password123" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Login successful",
        token: expect.any(String),
      })
    );
  });

  test("should return 200 and a JWT token for a successful data analyst login", async () => {
    findAdministratorByUsername.mockResolvedValue(null);
    findHealthcareWorkerByUsername.mockResolvedValue(null);
    findDataAnalystByUsername.mockResolvedValue(mockAnalystUser);
    req.body = { username: "analystUser", password: "password123" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Login successful",
        token: expect.any(String),
      })
    );
  });

  test("should return 500 on server error", async () => {
    findAdministratorByUsername.mockRejectedValue(new Error("Database error"));
    req.body = { username: "adminUser", password: "password123" };

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Server error",
      })
    );
  });
});
