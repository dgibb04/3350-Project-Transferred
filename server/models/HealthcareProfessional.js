const pool = require("../db/db");

const findHealthcareProfessionalByUsername = async (username) => {
  const query = "SELECT * FROM HealthcareProfessional WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createHealthcareProfessional = async (username, hashedPassword) => {
  const query =
    "INSERT INTO HealthcareProfessional (username, password) VALUES ($1, $2) RETURNING *";
  const result = await pool.query(query, [username, hashedPassword]);
  return result.rows[0];
};
module.exports = {
  findHealthcareProfessionalByUsername,
  createHealthcareProfessional,
};
