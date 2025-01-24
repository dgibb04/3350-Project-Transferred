const pool = require("../db/db");

const findDataAnalystByUsername = async (username) => {
  const query = "SELECT * FROM DataAnalyst WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

module.exports = { findDataAnalystByUsername };
