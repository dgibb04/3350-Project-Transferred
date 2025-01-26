const { Router } = require("express");
const { registerUser, loginUser } = require("../controllers/userController");
const { authorizeRole } = require("../middlewares/authMiddleware");

const router = Router();

// Register Route
router.post("/register", authorizeRole(["Administrator"]), registerUser);

// Login Route
router.post("/login", loginUser);

module.exports = router;
