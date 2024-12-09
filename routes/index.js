// content router 
const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const {sessionMiddleware, verifySession} = require("../config/session.js");
// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");
const verifyResetPasswordToken = require("../middleware/verifyResetPasswordToken.js");
const verifyAdminAccess = require("../middleware/verifyAdminAccess.js");
const locale = require("../middleware/locale.js");

// Import controller
const content = require("../controllers/index.js");

// initialize router
const router = express.Router();

router.use(sessionMiddleware);
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());
router.use(express.urlencoded({ extended: true }));
router.use(express.json());

//get user locale on every page visit
router.use(locale);



//* core view/html rendering routes

// no verify session because the session expired page redirects 
router.route("/").get(verifyLogin, verifyCart, content.homePage);

router.route("/admin/view_users").get(verifySession, verifyAdminAccess, verifyCart, content.viewUsersPage);

router.route("/admin/edit_user/:id").get(verifySession, verifyAdminAccess, verifyCart, content.editUserPage);

router.route("/auth").get(verifySession, verifyLogin, verifyCart, content.authPage);

//page from password reset link sent to email. No session
router.route("/auth/reset_password").get(verifyResetPasswordToken, content.resetPasswordPage);

//static html, no session
router.route("/auth/reset_password_success").get(content.resetPasswordSuccessPage);

router.route("/cart").get(verifySession, verifyLogin, verifyCart, content.cartPage);

router.route("/checkout").get(verifySession, verifyCart, content.checkoutPage);

router.route("/profile").get(verifySession, verifyLogin, verifyCart, content.profilePage);

router.route("/search_page").get(verifySession, verifyLogin, verifyCart, content.searchPage);

//static html, no session
router.route("/session_expired").get(content.sessionExpiredPage);




// Export the router object
module.exports = router;
