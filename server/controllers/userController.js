const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  findAdministratorByUsername,
} = require("../models/Administator");
const {
  findHealthcareWorkerByUsername,
} = require("../models/HealthcareWorker");
const {
  findDataAnalystByUsername,
} = require("../models/DataAnalyst");

// Getters for each type of user
const {
  getAllAdministrators,
} = require("./adminController");
const {
  getAllHealthcareWorkers,
} = require("./healthWorkerController");
const {
  getAllDataAnalysts,
} = require("./dataAnalystController");

const getAllUsers = async (req, res, next) => {
  try {
    const [Administators, healthcareWorkers, dataAnalysts] = await Promise.all([
      getAllAdministrators(req, res, next, true), // Passing true to return raw data
      getAllHealthcareWorkers(req, res, next, true),
      getAllDataAnalysts(req, res, next, true),
    ]);

    return res.status(200).json({
      administators,
      healthcareWorkers,
      dataAnalysts,
    });
  } catch (error) {
    next(error);
  }
};

// MOVED INTO SEPARATE CONTROLLERS
// const registerUser = async (req, res) => {
//   const { username, password, role } = req.body;
//   try {
//     let user;
//     const hashedPassword = await bcrypt.hash(password, 10);
//     if (role === "Administrator") {
//       user = await createAdministrator(username, hashedPassword);
//     } else if (role === "HealthcareWorker") {
//       user = await createHealthcareWorker(username, hashedPassword);
//     } else if (role === "DataAnalyst") {
//       user = await createDataAnalyst(username, hashedPassword);
//     } else {
//       return res.status(400).json({ message: "Invalid role" });
//     }

//     res.status(201).json({ message: "User registered successfully", user });
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error });
//   }
// };

const loginUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    let user = null;
    let role = null;

    user = await findAdministratorByUsername(username);
    if (user) role = "Administrator";

    if (!user) {
      user = await findHealthcareWorkerByUsername(username);
      if (user) role = "HealthcareWorker";
    }

    if (!user) {
      user = await findDataAnalystByUsername(username);
      if (user) role = "DataAnalyst";
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(user.password)
      console.log(password)
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const payload = { username: user.username, role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

const registerUser = async (req, res) => {
  return res.status(200).json({message: "Not implemented yet"});
}

module.exports = { registerUser, loginUser, getAllUsers };
