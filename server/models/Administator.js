const pool = require("../db/db");

const findAdministratorByUsername = async (username) => {
  const query = "SELECT * FROM Administrator WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createAdministrator = async (username, hashedPassword) => {
  const query =
    "INSERT INTO Administrator (username, password) VALUES ($1, $2)";
  const result = await pool.query(query, [username, hashedPassword]);
  return result.rows[0];
};

module.exports = { findAdministratorByUsername, createAdministrator };
