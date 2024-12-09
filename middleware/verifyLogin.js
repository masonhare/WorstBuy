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
  try {


    // Check if the user is logged in by looking for user data in the session
    if (!req.session.user) {
      req.session.isLoggedIn = false;
      req.isLoggedIn = req.session.isLoggedIn;
      return next(); // Proceed to the next middleware or route handler
    }

    // If user data is present in session, mark user as logged in
    req.session.isLoggedIn = true;
    req.isLoggedIn = req.session.isLoggedIn;
    req.userData = req.session.user; // Attach user data to the request object
    return next(); // Proceed to the next middleware or route handler
  
  } catch (error) {
    console.error("Error verifying login:", error);
    return next(error); // Pass any errors to the error handler
  }
};

// Export the middleware for use in other parts of the application
module.exports = verifyLogin;
