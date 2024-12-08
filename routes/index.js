// content router 
const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const {sessionMiddleware} = require("../config/session.js");
// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");
const verifyResetPasswordToken = require("../middleware/verifyResetPasswordToken.js");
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

router.route("/").get(verifyLogin, verifyCart, content.homePage);

router.route("/admin/view_users").get(verifyLogin, verifyCart, content.viewUsersPage);

router.route("/admin/edit_user/:id").get(verifyLogin, verifyCart, content.editUserPage);

router.route("/auth").get(verifyLogin, verifyCart, content.authPage);

router.route("/auth/reset_password").get(verifyResetPasswordToken, content.resetPasswordPage);

router.route("/auth/reset_password_success").get(content.resetPasswordSuccessPage);

router.route("/cart").get(verifyLogin, verifyCart, content.cartPage);

router.route("/checkout").get(verifyCart, content.checkoutPage);

router.route("/profile").get(verifyLogin, verifyCart, content.profilePage);

router.route("/search_page").get(verifyLogin, verifyCart, content.searchPage);





// Export the router object
module.exports = router;
