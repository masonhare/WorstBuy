const session = require('express-session');
require('dotenv').config();

module.exports = session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  resave: false, //
  saveUninitialized: true,
  cookie: {
    secure: process.env.NODE_ENV === "production", // Ensure this is true for production environments with HTTPS
    maxAge: 1000 * 60, // 1 minute
  }
});
