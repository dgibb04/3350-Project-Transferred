const { Strategy, ExtractJwt } = require("passport-jwt");
const { findAdministratorByUsername } = require("../models/Administator");
const { findDataAnalystByUsername } = require("../models/DataAnalyst");
const {
  findHealthcareWorkerByUsername,
} = require("../models/HealthcareWorker");
require("dotenv").config();

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || "secret",
};

module.exports = (passport) => {
  passport.use(
    new Strategy(options, async (jwt_payload, done) => {
      try {
        let user;

        // Check Administrator table
        user = await findAdministratorByUsername(jwt_payload.username);
        if (user) return done(null, { ...user, role: "Administrator" });

        // Check HealthcareProfessional table
        user = await findHealthcareWorkerByUsername(jwt_payload.username);
        if (user)
          return done(null, { ...user, role: "HealthcareWorker" });

        // Check DataAnalyst table
        user = await findDataAnalystByUsername(jwt_payload.username);
        if (user) return done(null, { ...user, role: "DataAnalyst" });

        // user not found
        return done(null, false);
      } catch (err) {
        return done(err, false);
      }
    })
  );
};
