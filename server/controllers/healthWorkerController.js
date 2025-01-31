const {
  getHealthcareWorkers, createHealthcareWorker, deleteHealthcareWorker: deleteHW,
} = require("../models/HealthcareWorker");

const getAllHealthcareWorkers = async (req, res, next) => {
  try {
    const healthcareWorkers = await getHealthcareWorkers();
    return res.status(200).json({ healthcareWorkers });
  } catch (err) {
    return next(err);
  }
};

const registerHealthcareWorker = async (req, res, next) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createHealthcareWorker(username, hashedPassword);

    res
      .status(201)
      .json({ message: "HealthcareWorker registered successfully", user });
  } catch (error) {
    return next(err);
  }
};

const deleteHealthcareWorker = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedHealthcareWorker = await deleteHW(id);
    if (!deletedHealthcareWorker) {
      return res.status(404).json({ message: "HealthcareWorker not found" });
    }
    return res
      .status(200)
      .json({
        message: "HealthcareWorker deleted successfully",
        deletedHealthcareWorker,
      });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAllHealthcareWorkers, registerHealthcareWorker, deleteHealthcareWorker }