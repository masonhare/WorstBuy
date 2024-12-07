// session configuration
const redisClient = require('./redis');
const session = require('express-session');
require('dotenv').config();


module.exports = session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  resave: false,
  saveUninitialized: true, 
  cookie: {
    secure: process.env.NODE_ENV === "production", // Secure cookies for HTTPS in production
    maxAge: 1000 * 10 * 6 * 10, // 10 minute 
  },
});
