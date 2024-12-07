// auth router
const express = require("express");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const path = require("path");
// Import middleware
const verifyLogin = require("../middleware/verifyLogin.js");
const verifyCart = require("../middleware/verifyCart.js");
const verifyResetPasswordToken = require("../middleware/verifyResetPasswordToken.js");
// Import session configuration
const session = require("../config/session.js");
// Import controller
const auth = require("../controllers/auth.js");

// initialize the router
const router = express.Router();

router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());
router.use(session);

// Routes



router.route("/login")
  .post(auth.login);

router.route("/register")
  .post(auth.register);


router.route("/logout")
  .post(auth.logout);

router.route("/delete_account").delete(verifyLogin, auth.deleteAccount);

router.route("/reset_password")
  .post(verifyLogin, auth.postResetPassword)
  .put(verifyResetPasswordToken, auth.putResetPassword);



module.exports = router;
