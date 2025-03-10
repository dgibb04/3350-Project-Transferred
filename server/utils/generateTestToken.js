const jwt = require("jsonwebtoken")
require("dotenv").config();

const generateTestToken = (user) => {
    return jwt.sign(
        {
            username: user.username,
            role: user.role,
        },
        process.env.JWT_SECRET || "testsecret",
        { expiresIn: "1h" }
    );
};

module.exports = { generateTestToken };