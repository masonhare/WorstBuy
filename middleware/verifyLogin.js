/**
 * Middleware to verify if the user is logged in by checking the session.
 * @function verifyLogin
 * @description This function checks if the user is logged in by looking for user data in the session. 
 * If user data is present, it attaches it to `req.userData` and sets `req.isLoggedIn` to `true`. 
 * If no user data is found, it sets `req.isLoggedIn` to `false` and allows the request to proceed.
 * @param {object} req - The request object representing the HTTP request.
 * @param {object} res - The response object representing the HTTP response.
 * @param {function} next - The callback function to pass control to the next middleware or route handler.
 */


const verifyLogin = (req, res, next) => {
  req.userData = null; // Initialize user data as null by default
  
  // Check if the user is logged in by looking for user data in the session
  if (!req.session.user) {
    console.error("No user data found in session. You must not be logged in. (verifyLogin middleware)"); // Log if no user data is found
    req.isLoggedIn = false; // Mark user as not logged in
    return next(); // Proceed to the next middleware or route handler
  }

  // If user data is present in session, mark user as logged in
  req.isLoggedIn = true;
  req.userData = req.session.user; // Attach user data to the request object
  console.log("User data found in session. You are logged in. (verifyLogin middleware)"); // Log that user data is found
  next(); // Proceed to the next middleware or route handler
};

// Export the middleware for use in other parts of the application
module.exports = verifyLogin;
