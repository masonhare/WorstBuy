// session configuration
require('dotenv').config();
const session = require('express-session');
let { RedisStore } = require('connect-redis'); //needed for production environment
const redisClient = require('./redis.js');

// session configuration middleware
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  credentials: true, // Allow credentials to be sent with requests
  resave: false,
  store: new RedisStore({ client: redisClient, }),
  saveUninitialized: false,  // Save new sessions
  cookie: {
    secure: process.env.NODE_ENV === "production" ? "true" : "auto",
    httpOnly: true, // Cookies are only accessible via HTTP(S)
    maxAge: 1000 * 60 * 60, // 1 hour
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  },

});

// Middleware to verify if session is active
//*status code 499 is universal to Worst for describing invalid session
function verifySession(req, res, next) {
  // Get the session ID from the cookie
  const sessionId = req.sessionID; // Get the session ID from the sessiom s

  if (!sessionId) {
    console.log("Session ID does not exist in store. Session is invalid (verifySession middleware)");
    return res.status(499).json({ message: "Session has expired, return to home page and refresh for new session." });
  }
    console.log(sessionId);
  // Use session store to get the session by its ID
  req.sessionStore.get(sessionId, (err, session) => {
    if (err) {
      console.error("Error retrieving session from store:", err);
      return res.status(499).json({ message: "Session has expired, return to home page and refresh for new session." });
    }
    if (!session) {
      console.log("Session not found in store. Session is invalid (verifySession middleware)");
      return res.status(499).json({ message: "Session has expired, return to home page and refresh for new session." });
    }
    console.log(session);
    // Session is valid
    console.log("Session found in store. Session is valid (verifySession middleware)");
    next();
  });
}




module.exports = { sessionMiddleware, verifySession };
