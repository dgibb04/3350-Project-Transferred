const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const { getAllUsers } = require('../controllers/userController');

const router = Router()

router.get('/', authorizeRole(['Administrator']), getAllUsers);

module.exports = router;