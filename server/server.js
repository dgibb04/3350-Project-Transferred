const express = require("express");
const authRouter = require("./routes/auth");
const { authorizeRole } = require("./middlewares/authMiddleware");
const passport = require('passport')
const port = 5000;

require("./config/passport")(passport);
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(passport.initialize());

// Routes
app.get("/", (req, res) => {
  res.sendStatus(200);
});

app.use('/auth', authRouter);

// Protected routes
app.get('/admin', authorizeRole(['Administrator']), (req, res) => {
    res.status(200).json({ message: 'Welcome Administrator!' });
});

app.listen(port, () => console.log(`Server has started on port:${port}`));
