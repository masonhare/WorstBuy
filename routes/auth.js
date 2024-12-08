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
const {sessionMiddleware} = require("../config/session.js");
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

router.route("/login").post(rateLimiter, auth.login);

router.route("/register").post(rateLimiter, auth.register);


router.route("/logout").post(auth.logout);

router.route("/delete_account").delete(verifyLogin, auth.deleteAccount);

router.route("/reset_password")
  .post(verifyLogin, auth.postResetPassword)
  .put(verifyResetPasswordToken, auth.putResetPassword);



module.exports = router;
