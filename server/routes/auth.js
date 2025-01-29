const { Router } = require("express");
const { loginUser } = require("../controllers/userController");

const router = Router();

// Login Route
router.post("/login", loginUser);

module.exports = router;
