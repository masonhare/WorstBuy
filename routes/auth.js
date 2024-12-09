// auth router
const express = require("express");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const path = require("path");
// Import middleware
const verifyLogin = require("../middleware/verifyLogin.js");
const verifyResetPasswordToken = require("../middleware/verifyResetPasswordToken.js");
const rateLimiter = require("../middleware/rateLimiter.js");

// Import session configuration
const {sessionMiddleware, verifySession} = require("../config/session.js");
// Import controller
const auth = require("../controllers/auth.js");

// initialize the router
const router = express.Router();

router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());
router.use(sessionMiddleware);



// Routes

router.route("/login").post(verifySession, rateLimiter, auth.login);

router.route("/register").post(verifySession, rateLimiter, auth.register);


router.route("/logout").post(verifySession, auth.logout);

router.route("/delete_account").delete(verifySession, verifyLogin, auth.deleteAccount);

router.route("/reset_password")
  .post(verifySession, verifyLogin, auth.postResetPassword)
  .put(verifyResetPasswordToken, auth.putResetPassword);



module.exports = router;
