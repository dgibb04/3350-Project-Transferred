const pool = require("../db/db");

const getAllHealthCamps = async () => {
    const query = `
        SELECT hc.campid, hc.village, hc.latitude, hc.longitude, hc.createdat, COUNT(p.healthcardno) AS patientCount
        FROM HealthCamp hc
        LEFT JOIN Patient p ON hc.campid = p.healthcamp
        GROUP BY hc.campid, hc.village, hc.latitude, hc.longitude, hc.createdat
    `;
    const { rows } = await pool.query(query);
    return rows;
};

module.exports = { getAllHealthCamps };