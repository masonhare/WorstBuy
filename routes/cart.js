//cart router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config(); // Load environment variables
const session = require("../config/session.js");

// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");

// Import controller
const cart = require("../controllers/cart.js");

// setup router
const router = express.Router();

router.use(session);
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());


//* Routes

router.route("/").get(verifyLogin, verifyCart, cart.cartPage);

router.route("/add").post(verifyCart, cart.add);

router.route("/update").put(verifyCart, cart.update);

router.route("/remove").delete(verifyCart, cart.remove);

router.route("/clear").delete(verifyCart, cart.clear);

module.exports = router;
