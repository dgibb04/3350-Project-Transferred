const { Router } = require("express");
const { authorizeRole } = require("../middlewares/authMiddleware");
const {
  registerAdministrator,
  getAllAdministrators,
  deleteAdministrator,
} = require("../controllers/adminController");

const adminRouter = Router();

// create/register an administrator
adminRouter.post("/", authorizeRole(["Administrator"]), registerAdministrator);

// get all administrators
adminRouter.get("/", authorizeRole(["Administrator"]), getAllAdministrators);

// delete administrator
adminRouter.delete(
  "/:username",
  authorizeRole(["Administrator"]),
  deleteAdministrator
);

module.exports = adminRouter;
