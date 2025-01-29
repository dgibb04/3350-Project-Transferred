import {
    getDataAnalysts,
    createDataAnalyst,
    deleteDataAnalyst,
  } from "../models/DataAnalyst";
  
  export const getAllDataAnalysts = async (req, res, next) => {
    try {
      const dataAnalysts = await getDataAnalysts();
      return res.status(200).json({ dataAnalysts });
    } catch (err) {
      return next(err);
    }
  };
  
  export const registerDataAnalyst = async (req, res, next) => {
    const { username, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await createDataAnalyst(username, hashedPassword);
  
      res
        .status(201)
        .json({ message: "DataAnalyst registered successfully", user });
    } catch (error) {
      return next(err);
    }
  };
  
  export const deleteDataAnalyst = async (req, res, next) => {
    try {
      const { id } = req.params;
  
      const deletedDataAnalyst = await deleteDataAnalyst(id);
      if (!deletedDataAnalyst) {
        return res.status(404).json({ message: "DataAnalyst not found" });
      }
      return res
        .status(200)
        .json({ message: "DataAnalyst deleted successfully", deletedDataAnalyst });
    } catch (err) {
      return next(err);
    }
  };
  