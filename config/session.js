// session configuration
require('dotenv').config();
const session = require('express-session');
let { RedisStore } = require('connect-redis'); //needed for production environment
const redisClient = require('./redis.js');


const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  credentials: true, // Allow credentials to be sent with requests
  resave: false,
  store: new RedisStore({ client: redisClient, }),
  saveUninitialized: false,  // Save new sessions
  cookie: {
    secure: process.env.NODE_ENV === "production" ? "true" : "auto",
    httpOnly: true, // Cookies are only accessible via HTTP(S)
    maxAge: 1000 * 10 * 6 * 10, // 10 minute 
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  },

});




module.exports = { sessionMiddleware };
