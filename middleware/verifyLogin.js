/**
 * @module verifyLogin
 * @description This middleware module is dedicated to a function that checks if the user is logged in
 * @requires jsonwebtoken
 * @exports verifyLogin - A middleware function to verify if the user is logged in
 */

// Import jsonwebtoken package for JWT verification
const jwt = require("jsonwebtoken");

/**
 * Middleware to verify if the user is logged in by checking the presence and validity of an access token.
 * @function verifyLogin
 * @description This function looks for an `accessToken` in the cookies and verifies it using JWT. 
 * If the token is valid, it attaches the user data to `req.user` and sets `req.isLoggedIn` to `true`. 
 * If the token is missing or invalid, it sets `req.isLoggedIn` to `false` and allows the request to proceed.
 * @param {object} req - The request object representing the HTTP request.
 * @param {object} res - The response object representing the HTTP response.
 * @param {function} next - The callback function to pass control to the next middleware or route handler.
 */
const verifyLogin = (req, res, next) => {

    req.userData = null; // Initialize the userData object as null initially
    
    // Check if the user is logged in by verifying the presence of the access token in cookies
    if (!req.cookies.userAccessToken) { // If there is no access token in the cookies
      console.error("No access token found. (verifyLogin middleware)"); // Log a message indicating no access token was found
      req.isLoggedIn = false; // Mark the user as not logged in
      return next(); // Proceed to the next middleware or route handler
    }
  
    // Verify the access token using jsonwebtoken's verify function
    jwt.verify(req.cookies.userAccessToken, process.env.ACCESS_TOKEN_SECRET, (err, userData) => {
      if (err) {
        console.error("Access token verification failed. (verifyLogin middleware)"); // Log a message indicating token verification failed
        req.isLoggedIn = false; // If token verification fails, mark the user as not logged in
      } else {
        req.isLoggedIn = true; // If the token is valid, mark the user as logged in
        req.userData = userData; // Attach the user data to the request object
      }
      next(); // Proceed to the next middleware or route handler
    });
  };

// Export the middleware function for use in other parts of the application
module.exports = verifyLogin; // Export the middleware for use in the application
