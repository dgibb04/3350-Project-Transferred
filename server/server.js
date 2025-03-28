const express = require("express");
const authRouter = require("./routes/auth");
const adminRouter = require("./routes/adminRouter");
const dataAnalystRouter = require("./routes/dataAnalystRouter");
const healthWorkerRouter = require("./routes/healthWorkerRouter");
const userRouter= require("./routes/userRouter")
const patientAccessRouter= require("./routes/patientAccessRouter");
const healthCampRouter = require("./routes/healthCampRouter");
const { authorizeRole } = require("./middlewares/authMiddleware");
const passport = require("passport");
const cors = require("cors");
let port= 5000;
require("./config/passport")(passport);
require("dotenv").config();
const { loadModels } = require("./utils/faceRecognition");

loadModels().then(() => {
  console.log("Face API models loaded");
})

const app = express();
app.use(express.json());
app.use(passport.initialize());

const allowedOrigins = [
  process.env.FRONTEND_URL ||"https://storage.googleapis.com", // Frontend URL from .env
  "https://8081-cs-21bc691a-0a5c-4e5b-addc-6d3a347564c9.cs-us-east1-pkhd.cloudshell.dev", // Cloud Shell frontend
  "http://localhost:8081", "https://frontend-service-959601054753.us-central1.run.app" // Local testing
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true, // Allow cookies & headers
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allow preflight requests
  allowedHeaders: ["Content-Type", "Authorization"], // Allow necessary headers
  optionsSuccessStatus: 200, // Handle preflight requests correctly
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
app.use("/api/health-camps", healthCampRouter);

if (process.env.NODE_ENV !== "test") {
  port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server has started on port:${port}`));
}

module.exports = app;
