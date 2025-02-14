const {
  getDataAnalysts, createDataAnalyst, deleteDataAnalyst: deleteDA,
} = require("../models/DataAnalyst");
const bcrypt = require('bcryptjs')

const getAllDataAnalysts = async (req, res, next) => {
  try {
    const dataAnalysts = await getDataAnalysts();
    return res.status(200).json({ dataAnalysts });
  } catch (err) {
    return next(err);
  }
};

const registerDataAnalyst = async (req, res, next) => {
  const { username, password, email} = req.body;

  // Validation

  if (!username || !password || !email || username.trim() === "" || email.trim() === "" || password.trim() === "") {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createDataAnalyst(username, hashedPassword, email);

    res
      .status(201)
      .json({ message: "DataAnalyst registered successfully", user });
  } catch (err) {
    return next(err);
  }
};

const deleteDataAnalyst = async (req, res, next) => {
  try {
    const { username } = req.params;

    const deletedDataAnalyst = await deleteDA(username);
    if (!deletedDataAnalyst) {
      return res.status(404).json({ message: "DataAnalyst not found" });
    }
    return res
      .status(200)
      .json({ message: "DataAnalyst deleted successfully", deletedDataAnalyst });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAllDataAnalysts, registerDataAnalyst, deleteDataAnalyst }