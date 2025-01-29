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

const getAdministrators = async () => {
  const query = "SELECT id, username, email FROM Administrator";
  const result = await pool.query(query);
  return result.rows;
};

const updateAdministrator = async (id, username, email, hashedPassword) => {
  const query =
    "UPDATE Administrator SET username = $1, email = $2, password = $3 WHERE id = $4 RETURNING *";
  const result = await pool.query(query, [username, email, hashedPassword, id]);
  return result.rows[0];
};

const deleteAdministrator = async (id) => {
  const query = "DELETE FROM Administrator WHERE id = $1 RETURNING *";
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  findAdministratorByUsername,
  createAdministrator,
  getAdministrators,
  updateAdministrator,
  deleteAdministrator,
};
