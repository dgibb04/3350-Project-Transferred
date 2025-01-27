const pool = require("../db/db");

const findDataAnalystByUsername = async (username) => {
  const query = "SELECT * FROM DataAnalyst WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createDataAnalyst = async (username, hashedPassword) => {
  const query = 'INSERT INTO DataAnalyst (username, password) VALUES ($1, $2) RETURNING *';
  const result = await pool.query(query, [username, hashedPassword]);
  return result.rows[0];
};

module.exports = { findDataAnalystByUsername, createDataAnalyst };
