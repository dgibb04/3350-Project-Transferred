const pool = require("../db/db");

const findHealthcareWorkerByUsername = async (username) => {
  const query = "SELECT * FROM HealthcareWorker WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createHealthcareWorker = async (username, hashedPassword, email) => {
  const query =
    "INSERT INTO HealthcareWorker (username, password, email) VALUES ($1, $2, $3) RETURNING *";
  const result = await pool.query(query, [username, hashedPassword, email]);
  return result.rows[0];
};

const getHealthcareWorkers = async () => {
  const query = "SELECT username, email FROM HealthcareWorker";
  const result = await pool.query(query);
  return result.rows;
};

const updateHealthcareWorker = async (oldUsername, username, email, hashedPassword) => {
  const query =
    "UPDATE HealthcareWorker SET username = $1, email = $2, password = $3 WHERE username = $4 RETURNING *";
  const result = await pool.query(query, [username, email, hashedPassword, oldUsername]);
  return result.rows[0];
};

const deleteHealthcareWorker = async (username) => {
  const query = "DELETE FROM HealthcareWorker WHERE username = $1 RETURNING *";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

module.exports = {
  findHealthcareWorkerByUsername,
  createHealthcareWorker,
  getHealthcareWorkers,
  updateHealthcareWorker,
  deleteHealthcareWorker,
};
