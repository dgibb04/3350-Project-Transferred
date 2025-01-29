import {
  getAdministrators,
  createAdministrator,
  deleteAdministrator,
} from "../models/Administator";

export const getAllAdministrators = async (req, res, next) => {
  try {
    const administrators = await getAdministrators();
    return res.status(200).json({ administrators });
  } catch (err) {
    return next(err);
  }
};

export const registerAdministrator = async (req, res, next) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createAdministrator(username, hashedPassword);

    res
      .status(201)
      .json({ message: "Adminstrator registered successfully", user });
  } catch (error) {
    return next(err);
  }
};

export const deleteAdministrator = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedAdmin = await deleteAdministrator(id);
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
