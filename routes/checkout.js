// checkout router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
// Import session configuration
const {sessionMiddleware} = require("../config/session.js");
// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const rateLimiter = require("../middleware/rateLimiter.js");
// import checkout controller
const checkout = require("../controllers/checkout.js");



// Initialize router
const router = express.Router();

router.use(sessionMiddleware);
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());
router.use(express.json());
//apply rate limiter to checkout 
router.use(rateLimiter);

//* routes

router
  .route("/").post(verifyCart, checkout.checkout);



// Export the router
module.exports = router;
