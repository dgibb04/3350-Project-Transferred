const pool = require("../db/db");

const findDataAnalystByUsername = async (username) => {
  const query = "SELECT * FROM DataAnalyst WHERE username = $1";
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

const createDataAnalyst = async (username, hashedPassword, email) => {
  const query =
    "INSERT INTO DataAnalyst (username, password, email) VALUES ($1, $2, $3) RETURNING *";
  const result = await pool.query(query, [username, hashedPassword, email]);
  return result.rows[0];
};

const getDataAnalysts = async () => {
  const query = "SELECT username, email FROM DataAnalyst";
  const result = await pool.query(query);
  return result.rows;
};

const updateDataAnalyst = async (id, username, email, hashedPassword) => {
  const query =
    "UPDATE DataAnalyst SET username = $1, email = $2, password = $3 WHERE id = $4 RETURNING *";
  const result = await pool.query(query, [username, email, hashedPassword, id]);
  return result.rows[0];
};

const deleteDataAnalyst = async (id) => {
  const query = "DELETE FROM DataAnalyst WHERE id = $1 RETURNING *";
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  findDataAnalystByUsername,
  createDataAnalyst,
  getDataAnalysts,
  updateDataAnalyst,
  deleteDataAnalyst,
};
