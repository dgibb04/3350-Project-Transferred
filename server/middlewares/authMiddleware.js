const passport = require("passport");

const authorizeRole = (allowedRoles) => (req, res, next) => {

  passport.authenticate("jwt", { session: false }, (err, user) => {
    if (err || !user) {
      console.log("User:", user); // Debugging
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!allowedRoles.includes(user.role)) {
      return res
        .status(403)
        .json({ message: "Forbidden: Insufficient privileges" });
    }

    req.user = user;
    next();
  })(req, res, next);
};

module.exports = { authorizeRole };
