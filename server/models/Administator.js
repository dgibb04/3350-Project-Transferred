const pool = require("../db/db");

const findAdministratorByUsername = async (username) => {
  const query = "SELECT * FROM Administrator WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createAdministrator = async (username, hashedPassword, email) => {
  const query =
    "INSERT INTO Administrator (username, password, email) VALUES ($1, $2, $3) RETURNING *";
  const result = await pool.query(query, [username, hashedPassword, email]);
  return result.rows[0];
};

const getAdministrators = async () => {
  const query = "SELECT username, email FROM Administrator";
  const result = await pool.query(query);
  return result.rows;
};

const updateAdministrator = async (oldUsername, username, email, hashedPassword) => {
  const query =
    "UPDATE Administrator SET username = $1, email = $2, password = $3 WHERE username = $4 RETURNING *";
  const result = await pool.query(query, [username, email, hashedPassword, oldUsername]);
  return result.rows[0];
};

const deleteAdministrator = async (username) => {
  const query = "DELETE FROM Administrator WHERE username = $1 RETURNING *";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

module.exports = {
  findAdministratorByUsername,
  createAdministrator,
  getAdministrators,
  updateAdministrator,
  deleteAdministrator,
};
