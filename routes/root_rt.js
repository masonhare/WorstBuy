/**
 * @module root_rt
 * @description Main router for the home page backend, including HTML rendering and access/refresh token management.
 * @requires express
 * @requires path
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyLogin
 * @requires ../models
 * @exports router - The root page router exported to server.js.
 */

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const verifyCartAccessToken = require("../middleware/verifyCartAccessToken.js");
const verifyLogin = require("../middleware/verifyLogin.js");

const { Product, User } = require("../models/index.js");

// initialize router
const router = express.Router();

// Middleware setup
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());


//* Routes

/**
 * GET /
 * @function get
 * @description GET request; Full Route: (/). Renders the home page with cart details and login status.
 * @param {function} verifyLogin - Middleware to verify the user's login status.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the home page with the appropriate details.
 */
router.route("/").get(verifyLogin, verifyCartAccessToken, async(req, res) => {
  const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware
  const cartData = req.cartData; // Get the 'req.cart' from middleware
  const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart


  const products = await Product.findAll();

  //* get on sale products by filtering if the sale price is less than the original price
  const onSaleProducts = products.filter((product) => product.sale_price < product.price);

  //* get at most top 30 products that have have the highest bought_count
  // sort by bought_count in descending order
  products.sort((a, b) => b.bought_count - a.bought_count);
  // get the top 30 products (or less if < 30 products)
  const hotProducts = products.slice(0, 30);


  let you;
  if(loggedIn) {
    const email = req.userData.email;
    you = await User.findOne({ where: { email } });
  }

  res.render("root", {
    title: "Home",
    onSaleProducts,
    hotProducts,
    siteName: "Worst Buy", // (header.ejs)
    loggedIn, // (header.ejs)
    you, // (header.ejs)
    totalItems, // (header.ejs)
  });
});

// Export the router object
module.exports = router;
