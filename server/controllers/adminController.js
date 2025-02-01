const {
  getAdministrators, createAdministrator, deleteAdministrator: deleteAdmin,
} = require("../models/Administator");
const bcrypt = require('bcryptjs');

const getAllAdministrators = async (req, res, next) => {
  try {
    const administrators = await getAdministrators();
    return res.status(200).json({ administrators });
  } catch (err) {
    return next(err);
  }
};

const registerAdministrator = async (req, res, next) => {
  const { username, password, email } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createAdministrator(username, hashedPassword, email);

    res
      .status(201)
      .json({ message: "Adminstrator registered successfully", user });
  } catch (err) {
    return next(err);
  }
};

const deleteAdministrator = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedAdmin = await deleteAdmin(id);
    if (!deletedAdmin) {
      return res.status(404).json({ message: "Administrator not found" });
    }
    return res
      .status(200)
      .json({ message: "Administrator deleted successfully", deletedAdmin });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAllAdministrators, registerAdministrator, deleteAdministrator };

module.exports = { getAllAdministrators, registerAdministrator, deleteAdministrator };