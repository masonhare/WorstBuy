/**
 * Middleware to verify the cart data from the session.
 * @function verifyCartAccessToken
 * @description This function checks the presence of cart data in the session. 
 * If the data is missing, it initializes an empty cart in the session.
 * @param {object} req - The request object representing the HTTP request.
 * @param {object} res - The response object representing the HTTP response.
 * @param {function} next - The callback function to pass control to the next middleware or route handler.
 */
const verifyCart = (req, res, next) => {
  // Check if cart data is in session
  if (!req.session.cart) {
    req.session.cart = []; // Initialize an empty cart if not present
    console.warn("No cart data in session. Initializing empty cart. (verifyCart middleware)");
  } else {
    console.log("Cart is valid. (verifyCart middleware)");
  }

  // Attach cart data to req for further processing in the route handler
  req.cartData = req.session.cart;

  next(); // Proceed to the next middleware or route
};

// Export the middleware function
module.exports = verifyCart;
