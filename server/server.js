const express = require("express");
const authRouter = require("./routes/auth");
const adminRouter = require("./routes/adminRouter");
const dataAnalystRouter = require("./routes/dataAnalystRouter");
const healthWorkerRouter = require("./routes/healthWorkerRouter");
const userRouter= require("./routes/userRouter")
const patientAccessRouter= require("./routes/patientAccessRouter");
const { authorizeRole } = require("./middlewares/authMiddleware");
const passport = require("passport");
const port = 5000;
const cors = require("cors");

require("./config/passport")(passport);
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(passport.initialize());

const corsOptions = {
  origin: [process.env.FRONTEND_URL || "http://localhost:8081"], // Adjust this to match your frontend's URL
  credentials: true, // Allow cookies if needed
};

// Enable CORS for React Native requests only
app.use(cors(corsOptions));

// Routes

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/data-analyst", dataAnalystRouter);
app.use("/api/health-worker", healthWorkerRouter);
app.use("/api/users", userRouter);
app.use("/api/patient-data",patientAccessRouter);
app.use("/api/users", userRouter);

if (process.env.NODE_ENV !== "test") {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server has started on port:${port}`));
}

module.exports = app;
