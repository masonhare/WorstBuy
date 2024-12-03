/**
 * @module root_rt
 * @description Main router for the home page backend, including HTML rendering and access/refresh token management.
 * @requires express
 * @requires path
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../middleware/verifyCart
 * @requires ../middleware/verifyLogin
 * @requires ../models
 * @exports router - The root page router exported to server.js.
 */

const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const verifyCart = require("../middleware/verifyCart.js");
const verifyLogin = require("../middleware/verifyLogin.js");

const axios = require("axios");
const { DateTime } = require('luxon'); // Add this line for Luxon



const { Product, User } = require("../models/index.js");

// initialize router
const router = express.Router();

// Import session configuration
const session = require("../config/sessionConfig.js");

router.use(session);

router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());

// Helper function to calculate time remaining
function calculateTimeRemaining(seconds) {
  const days = Math.floor(seconds / (60 * 60 * 24));
  const hours = Math.floor((seconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return { days, hours, minutes, seconds: remainingSeconds };
}

//* Routes


router.route("/").get(verifyLogin, verifyCart, async (req, res) => {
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
  if (loggedIn) {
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



router.route("/session_status")
  .get((req, res) => {
    if (!req.session.user) {
      return res.status(201).json({ message: "No active session." });
    }

    const sessionExpiration = calculateTimeRemaining(req.session.cookie.maxAge / 1000);
    res.status(200).json({
      message: `Session expires in: ${sessionExpiration.days} days, ${sessionExpiration.hours} hours, ${sessionExpiration.minutes} minutes, ${sessionExpiration.seconds} seconds.`,
    });
  });


//router to retrieve the user's timezone for correct delivery date on purchase confirmation email
router.route("/timezone").post(verifyLogin, async(req, res) => {
  try {

    const { ip } = req.body;

    const loggedIn = req.isLoggedIn;
    let userData;

    //get the timezone from given ip
    // Get the user's timezone using ip-api based on their IP address
    const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
    const userTimezone = timezoneRes.data.timezone; // e.g., 'America/New_York'


    if (loggedIn) {
      userData = req.userData;
      console.log(`A Worst Buy user has connected: Name (${userData.name}) Email (${userData.email})
IP: (${ip}) Timezone: (${userTimezone})`.bgRed);
    } else {
      console.log(`A Worst Buy guest has connected: IP (${ip}) Timezone: (${userTimezone})`.bgRed);
    }
    
    // store the timezone in the session
    

    return res.status(200).json({ message: "Timezone received successfully by backend."});
  } catch (error) {
    console.error("Error receiving timezone: ", error);
    return res.status(500).json({ message: "Error receiving http request data in backend." });
  }
});

// Export the router object
module.exports = router;
