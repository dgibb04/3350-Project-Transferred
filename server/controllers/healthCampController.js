const { getAllHealthCamps } = require("../models/HealthCamp");

const fetchAllHealthCamps = async (req, res, next) => {
    try {
        const healthCamps = await getAllHealthCamps();
        res.status(200).json(healthCamps);
    } catch (err) {
        return next(err);
    }
};

module.exports = { fetchAllHealthCamps };