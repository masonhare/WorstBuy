//cart router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config(); // Load environment variables
const {sessionMiddleware, verifySession} = require("../config/session.js");

// Import middleware
const verifyCart = require("../middleware/verifyCart.js");

// Import controller
const cart = require("../controllers/cart.js");

// setup router
const router = express.Router();

router.use(sessionMiddleware);
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());

//apply verifyCart middleware to all routes
router.use(verifyCart);
//apply verifySession middleware to all routes
router.use(verifySession);


//* Routes


router.route("/add").post(cart.add);

router.route("/update").put(cart.update);

router.route("/remove").delete(cart.remove);

router.route("/clear").delete(cart.clear);

module.exports = router;
