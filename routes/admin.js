//admin router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const {sessionMiddleware} = require("../config/session.js");

// Import middleware
const upload = require("../middleware/multer.js"); // Multer config for file upload
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");
const rateLimiter = require("../middleware/rateLimiter.js");

// Import controller
const admin = require("../controllers/admin.js");

// initialize router
const router = express.Router();

router.use(sessionMiddleware);
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

//* apply rate limiter to all admin routes
router.use(rateLimiter);
//*ensure user is logged in for all routes
router.use(verifyLogin);

//* admin user management routes


router.route("/add_user").post(verifyCart, admin.addUser);

router.route("/delete_user/:id").delete(verifyCart, admin.deleteUser);

router.route("/edit_user/:id").post(verifyCart, admin.editUser);


//* admin product management routes

router.route("/add_product").post(upload.single("productImage"), admin.addProduct);

router.route("/edit_product").put(upload.single("productImage"), admin.editProduct);

router.route("/delete_product").delete(admin.deleteProduct);

module.exports = router;