/**
 * @module checkout_rt
 * @description Router for handling checkout operations, including rendering the checkout page and processing checkout requests.
 * @requires express
 * @requires path
 * @requires jsonwebtoken
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../controllers/emailController
 * @requires ../middleware/verifyCartAccessToken
 * @exports router - The checkout operations router exported to server.js.
 */



const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const { send } = require("../controllers/emailController.js");
const verifyCartAccessToken = require("../middleware/verifyCartAccessToken.js");

// Initialize router
const router = express.Router();

/**
 * Middleware to serve static files and parse cookies.
 */
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());


/**
 * Generate a cart access token after checkout.
 * @param {Array} cartData - The cart items to include in the token payload.
 * @description The access token expires in 1 day.
 * @returns {string} JWT cart access token.
 */
const generateCartAccessToken = (cartData) => {
  return jwt.sign({ cart: cartData }, process.env.CART_ACCESS_TOKEN_SECRET, { expiresIn: "1d" });
};

//* routes 


/**
 * GET /checkout
 * @function get
 * @description GET request; Full Route: (/checkout). Renders the checkout page with cart data or redirects to the cart page if the cart is empty.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the checkout page or redirects to the cart page.
 */
/**
 * POST /checkout
 * @function post
 * @description POST request; Full Route: (/checkout). Handles the checkout process, including calculating the total price, sending an email confirmation, and clearing the cart.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success or error message.
 */

router.route("/")
  .get(verifyCartAccessToken, (req, res) => {
    const cartData = req.cartData || [];

    if (cartData.length === 0) {
      return res.redirect("/cart"); // Redirect if cart is empty
    }

    res.render("checkout", {
      cartData,
      siteName: "Worst Buy",
    });
  })
  // Route to handle checkout process (POST request)
  .post(verifyCartAccessToken, async (req, res) => {
    const cartData = req.cartData || [];
    const checkoutData = req.body.data;
    const paymentData = req.body.paymentInfo;

    if (cartData.length === 0) {
      return res.status(400).json({ message: "Cart is empty!" });
    }

    // Calculate total price for checkout; sum is accumulated by multiplying quantity and price of each item and updating the sum
    const totalPrice = cartData.reduce(
      (sum, item) => sum + item.quantity * parseFloat(item.price), 0
    );

    // Prepare email data
    const emailData = {
      sender: process.env.EMAIL_USER,
      to: [checkoutData.email],
      subject: 'Worstbuy Checkout Successful!',
      htmlContent: `
        <strong>Your checkout was successful!</strong><br>
        Total price: $${totalPrice.toFixed(2)}<br>
        Order details:<br>
        <ul>
          ${cartData.map(item => `
            <li>${item.name} x${item.quantity} - $${(item.quantity * parseFloat(item.price)).toFixed(2)}</li>
          `).join("")}
        </ul>
        Name: ${checkoutData.name}<br>
        Address: ${checkoutData.address}<br>
        City: ${checkoutData.city}<br>
        State: ${checkoutData.state}<br>
        Zip: ${checkoutData.zip}<br>
        Shipping method: ${checkoutData["shipping-method"]}<br>
        Payment method: ${paymentData.method}<br>
        Total Price: $${totalPrice.toFixed(2)}<br>
      `,
    };

    // Send the email and handle checkout
    try {
      await send(emailData); // Send the email using the email controller
      console.log("Email sent successfully");

      // Clear the cart after successful checkout
      const accessToken = generateCartAccessToken([]); // Generate a new cart access token with empty cart data
      res.cookie("cartAccessToken", accessToken, { httpOnly: true });

      res.status(200).json({
        message: "Checkout successful!",
        price: totalPrice.toFixed(2),
        cartData,
        checkoutData,
        paymentData,
      });

    } catch (error) {
      console.error("Error sending email: ", error);
      res.status(500).json({ message: "Error during checkout." });
    }
  });

// Export the router
module.exports = router;
