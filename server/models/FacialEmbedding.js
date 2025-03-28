const pool = require("../db/db");

const insertFacialEmbedding = async (healthcardno, embedding) => {
    const query = `
      INSERT INTO FacialEmbedding (healthcardno, embedding)
      VALUES ($1, $2)
      ON CONFLICT (healthcardno) DO UPDATE SET embedding = EXCLUDED.embedding
    `;
    await pool.query(query, [healthcardno, embedding]);
  };
  
  module.exports = { insertFacialEmbedding };