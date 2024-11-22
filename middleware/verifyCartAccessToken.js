/**
 * @module verifyCartAccessToken
 * @description This middleware module is dedicated to a function that verifies if your cart is valid.
 * @requires jsonwebtoken
 * @exports verifyCartAccessToken - A middleware function to verify the cart access token from cookies.
 */

// Import jsonwebtoken package for JWT verification
const jwt = require("jsonwebtoken");

/**
 * Middleware to verify the cart access token from cookies.
 * @function verifyCartAccessToken
 * @description This function checks the presence of a `cartAccessToken` in the request cookies, 
 * verifies it using the secret key stored in `process.env.CART_ACCESS_TOKEN_SECRET`, 
 * and attaches the cart data to the request object if the token is valid. 
 * If the token is invalid or expired, it sets the `cart` property to an empty array and logs an error.
 * @param {object} req - The request object representing the HTTP request.
 * @param {object} res - The response object representing the HTTP response.
 * @param {function} next - The callback function to pass control to the next middleware or route handler.
 */
const verifyCartAccessToken = (req, res, next) => {
  const accessToken = req.cookies.cartAccessToken; // Get the cart access token from cookies

  try {
      // Verify the access token using JWT and secret key
      const cartToken = jwt.verify(accessToken, process.env.CART_ACCESS_TOKEN_SECRET);
      req.cartData = cartToken.cart || []; //** Ensure cart data is an array. set req.cart to the cart data from the token
  } catch (err) {
      req.cartData = []; //* Set an empty array as cart data to return if token is invalid or expired
      createEmptyCart(res); // Generate a new cart access token with empty cart data and store in cookie
      console.log("Cart access token is invalid or expired. Generating new one (Also cart data is now set to empty)");
  }

  next(); // Proceed to the next middleware or route
};

//util function to generate new cart access token to store in cookie with empty cart data
function createEmptyCart(res) { // res is used to set the cookie to store the token
  // Generate a new JWT with empty cart data
  const token = jwt.sign({ cart: [] }, process.env.CART_ACCESS_TOKEN_SECRET, {
      expiresIn: "1d",
  });

  // Store the token in a cookie (access by req.cookies.cartAccessToken)
  res.cookie("cartAccessToken", token, {
      httpOnly: true, // Protect cookie from client-side scripts
      maxAge: 1000 * 60 * 60 * 24, // 1 day in milliseconds
  });
}


// Export the middleware function for use in other modules
module.exports = verifyCartAccessToken; // Export the middleware function for use in other parts of the application
