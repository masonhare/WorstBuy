// checkout router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
// Import session configuration
const session = require("../config/session.js");
// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
// import checkout controller
const checkout = require("../controllers/checkout.js");

// Initialize router
const router = express.Router();

router.use(session);
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());

//* routes

router
  .route("/").post(verifyCart, checkout.checkout);



// Export the router
module.exports = router;
