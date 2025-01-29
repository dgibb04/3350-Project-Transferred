const pool = require("../db/db");

const findHealthcareWorkerByUsername = async (username) => {
  const query = "SELECT * FROM HealthcareWorker WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createHealthcareWorker = async (username, hashedPassword) => {
  const query =
    "INSERT INTO HealthcareWorker (username, password) VALUES ($1, $2) RETURNING *";
  const result = await pool.query(query, [username, hashedPassword]);
  return result.rows[0];
};
module.exports = {
  findHealthcareWorkerByUsername,
  createHealthcareWorker,
};
