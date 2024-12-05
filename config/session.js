// session configuration
const session = require('express-session');
require('dotenv').config();


module.exports = session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  resave: false,
  saveUninitialized: true, 
  cookie: {
    secure: process.env.NODE_ENV === "production", // Secure cookies for HTTPS in production
    maxAge: 1000 * 60, // 1 minute (rolling session expiration)
  },
});
