/**
 * @module myprofile_rt
 * @description Main router for the user's profile backend, including HTML rendering and access/refresh token management.
 * @requires express
 * @requires mysql2/promise
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyLogin
 * @requires ../models
 * @exports router - The user profile router exported to server.js.
 */

const express = require("express");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken.js"); // Imported custom middleware
const verifyLogin = require("../../middleware/verifyLogin.js"); // Imported custom middleware

//* import models
const { User } = require("../../models/index.js");

// initialize router
const router = express.Router();

// Middleware setup
router.use(cookieParser());

//* routes

/**
 * GET /myprofile
 * @function get
 * @description GET request; Full Route: (/myprofile). Renders the user's profile page, including user email, admin status, cart details, and login status.
 * @param {function} verifyLogin - Middleware to verify the user's login status.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the user's profile page or redirects to the login page if access is invalid.
 */
router.route("/").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware  

  // Verify access token
  if (!loggedIn) {
    //redirect to login page if access token is invalid
    console.log("Invalid access token. Redirecting to auth page.");
    return res.redirect("/auth");
  }

  //since the user is logged in, we can access the user data from req.user
  const userData = req.userData; // Get the 'req.userData' from verifyLogin middleware

  // Fetch the user's email from the database
  try {
    // Find the user in the database by email
    const user = await User.findOne({ where: { email: userData.email } });

    if (user) {
      //** fields needed to be calculated to render the partial header.ejs view
      const cartData = req.cartData; // Get the 'req.cart' from middleware
      const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

      res.render("account/myprofile", {
        title: "User Profile",
        email: user.email, // Pass the email from DB to the EJS template
        isAdmin: user.is_admin, // Pass the is_admin from DB  to the EJS template
        loggedIn: loggedIn, //  (header.ejs)
        totalItems, // (header.ejs)
        siteName: "Worst Buy", // (header.ejs)
      });
    } else {
      console.error("User in Auth token not found in database. Cannot render profile page. (/myprofile:GET)", error);
      return res.status(404).json({ message: "User in Auth token not found in db. Cannot render profile page" });
    }
  } catch (error) {
    console.error("Error accessing db (/myprofile:GET):", error);
    return res.status(500).json({ message: "Error accessing db" });
  }
});

//get: myprofile/account_manager

router.route("/account_manager").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware

  // Verify access token
  if (!loggedIn) {
    //redirect to login page if access token is invalid
    console.log("Invalid access token. Redirecting to auth page.");
    return res.redirect("/auth");
  }

  //since the user is logged in, we can access the user data from req.user
  const userData = req.userData; // Get the 'req.userData' from verifyLogin middleware

  // Fetch the user's email from the database
  try {
    // Find the user in the database by email
    const user = await User.findOne({ where: { email: userData.email } });

    if (user) {

       //** fields needed to be calculated to render the partial header.ejs view
       const cartData = req.cartData; // Get the 'req.cart' from middleware
       const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

      res.render("account/accountManager", {
        title: "Account Manager",
        email: user.email, // Pass the email from DB to the EJS template
        loggedIn: loggedIn, //  (header.ejs)
        totalItems, // (header.ejs)
        siteName: "Worst Buy", // (header.ejs)
      });
    } else {
      console.error("User in Auth token not found in database. Cannot render account manager page. (/myprofile/account_manager:GET)", error);
      return res.status(404).json({ message: "User in Auth token not found in db. Cannot render account manager page" });
    }
  } catch (error) {
    console.error("Error accessing db (/myprofile/account_manager:GET):", error);
    return res.status(500).json({ message: "Error accessing db" });
  }
});



module.exports = router; // Export the router object
