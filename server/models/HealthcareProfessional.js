const pool = require("../db/db");

const findHealthcareProfessionalByUsername = async (username) => {
  const query = "SELECT * FROM HealthcareProfessional WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

module.exports = { findHealthcareProfessionalByUsername };