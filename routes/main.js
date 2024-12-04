// main router 
const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const session = require("../config/session.js");

// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");

// Import controller
const main = require("../controllers/main.js");

// initialize router
const router = express.Router();

router.use(session);
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());

//* Routes

router.route("/").get(verifyLogin, verifyCart, main.homePage);

router.route("/site").get(main.redirectHome);

router.route("/site/searchpage").get(verifyLogin, verifyCart, main.searchPage);

router.route("/site/profile").get(verifyLogin, verifyCart, main.profilePage);


router.route("/session_status").get(main.sessionStatus);

router.route("/locale").post(verifyLogin, main.locale);

// Export the router object
module.exports = router;
