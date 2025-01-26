const { Pool } = require("pg");
require("dotenv").config();

// OLD 
// const pool = new Pool({
//   connectionString: process.env.DB_URL,
// });

const pool = new Pool({
  host:process.env.DB_HOST,
  port:process.env.DB_PORT,
  user:process.env.DB_USER,
  password:process.env.DB_PASSWORD,
  database:process.env.DB_NAME
})
console.log(process.env.DB_PASSWORD)

module.exports = pool;
