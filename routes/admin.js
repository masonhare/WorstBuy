//admin router
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const session = require("../config/session.js");
const upload = require("../config/multer.js"); // Multer config for file upload

// Import middleware
const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");

// Import controller
const admin = require("../controllers/admin.js");
const e = require("express");

// initialize router
const router = express.Router();

router.use(session);
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

//* admin user management routes

router.route("/view_users").get(verifyLogin, verifyCart, admin.viewUsersPage);

router.route("/add_user").post(verifyLogin, verifyCart, admin.addUser);

router.route("/delete_user/:id").delete(verifyLogin, verifyCart, admin.deleteUser);

router.route("/edit_user/:id")
  .get(verifyLogin, verifyCart, admin.editUserPage)
  .post(verifyLogin, verifyCart, admin.editUser);


//* admin product management routes

router.route("/add_product").post(verifyLogin, upload.single("productImage"), admin.addProduct);

router.route("/edit_product").put(verifyLogin, upload.single("productImage"), admin.editProduct);

router.route("/delete_product").delete(verifyLogin, admin.deleteProduct);

module.exports = router;