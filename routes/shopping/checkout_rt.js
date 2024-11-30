/**
 * @module checkout_rt
 * @description Router for handling checkout operations, including rendering the checkout page and processing checkout requests.
 * @requires express
 * @requires path
 * @requires jsonwebtoken
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../utils/sendEmail
 * @requires ../middleware/verifyCartAccessToken
 * @requires models
 * @exports router - The checkout operations router exported to server.js.
 */



const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const { send } = require("../../utils/sendEmail.js");
const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken.js");

// import product model
const { Product } = require("../../models/index.js");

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
    let cartData = req.cartData || [];

    //generate a new cart access token with updated cart data
    const accessToken = generateCartAccessToken(cartData);
    res.cookie("cartAccessToken", accessToken, { httpOnly: true });

    if (cartData.length === 0) {
      return res.redirect("/cart"); // Redirect if cart is empty
    }

    res.render("shopping/checkout", {
      cartData,
      siteName: "Worst Buy",
    });
  })
  // Route to handle checkout process (POST request)
  .post(verifyCartAccessToken, async (req, res) => {
    const cartData = req.cartData || [];
    const checkoutData = req.body.data;
    const paymentData = req.body.paymentInfo;

    // checkout process
    try {
      // Check if cart is empty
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

      // Process the order (which includes checking stock and updating the database)
      const orderResult = await processOrder(cartData);
      
      // if !orderResult.success is returned, then the stock must have been insufficient. 
      // any other error would have been thrown and caught in the catch block
      // either way, the checkout process is aborted
      if (!orderResult.success) {
        const updatedCartData = orderResult.cartData; // Update cart data with removed quantity/items that have insufficient stock
        //generate a new cart access token with updated cart data
        const accessToken = generateCartAccessToken(updatedCartData);
        res.cookie("cartAccessToken", accessToken, { httpOnly: true });
        return res.status(400).json({ message: orderResult.message });
      }

      // Log the successful result of the stock check
      console.log(orderResult.message);


      // Clear the cart after successful checkout
      const accessToken = generateCartAccessToken([]); // Generate a new cart access token with empty cart data
      res.cookie("cartAccessToken", accessToken, { httpOnly: true });

      // Send the email using the email controller
      await send(emailData);
      console.log("Email sent successfully");

      res.status(200).json({
        message: "Checkout successful!",
        price: totalPrice.toFixed(2),
        cartData,
        checkoutData,
        paymentData,
      });

    } catch (error) {
      console.error("ERROR DURING CHECKOUT: ", error);
      return res.status(500).json({ message: "Error during checkout. " });
    }
  });



//* utility function for verifying integrity of cart items and their corresponding status in the database
async function processOrder(cartData) {
  try {
    // Get the product IDs from the cart data to retrieve their respective products from the database
    const productIds = cartData.map(item => item.productId);
    // get the quantity of each product in the cart to compare with the stock in the database
    const quantities = cartData.map(item => item.quantity);
     //* Get all products from db that are in the cart
    const products = await Product.findAll({ where: { id: productIds } });

    //*these two checks ensure that the products and quantities are parallel arrays and that all products in the cart are found in the database
    // check if all product IDs and quantities were retrieved successfully
    if (productIds.length != quantities.length) {
      return { message: "Necessary product IDs or quantities of each item from cart failed to be retrieved completely! Checkout ABORTED", success: false };
    }
    // check if all products in cart were found in the database
    if (products.length !== productIds.length) { // Check if all products were found in the database
      return { message: "One or more products in cart not found in database! Checkout ABORTED", success: false };
    }

    //* verify if the stock of each product in the cart is sufficient for the quantity to purchase
    //* this is where we use the parallel arrays of products in db and quantities in cart
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      // check if the stock of this item is less than the quantity to purchase
      if (product.stock < quantities[i]) {
        console.error(`Insufficient stock for product ${product.name}. Stock: ${product.stock}, Quantity: ${quantities[i]}`);
        //calculate difference between stock and quantity (to remove amount from cart)
        const amountNotAvailableToBuy = quantities[i] - product.stock;
        console.log(`Amount not available to buy: ${amountNotAvailableToBuy}`);

        // find the cart item in cartData that corresponds to the product to remove the unavailable amount from the cart
        const cartItem = cartData.find(item => parseInt(item.productId) === product.id); //* parseInt to ensure intended comparison

        console.log(`Removing ${amountNotAvailableToBuy} from cart for product ID ${product.id}`);
        cartItem.quantity -= amountNotAvailableToBuy; // Remove the unavailable amount from the cart item
        console.log(`New quantity for product ID ${product.id}: ${cartItem.quantity}`);


        // remove the item from the cart if the quantity is now 0 after buying the available stock
        if (cartItem.quantity === 0) {
          console.log(`Removing product ID ${product.id} from cart because quantity is now 0`);
          cartData = cartData.filter(item => parseInt(item.productId) != product.id); //* parseInt to ensure intended comparison
        }

        // return the object that contains the message, result flag, and the updated cart data

        const message = "Stock is now insufficient for one or more products to purchase! Removing unavailable amount from cart!";
        return { message: message, success: false, cartData: cartData };
      }
    }
    //* loop through all products used in checkout in db and update their stocks to account for the quantity purchased
    //* also update the bought_count of each product, which is the total amount of the product bought by all customers
    for (let i = 0; i < products.length; i++) {
      const product = products[i]; // Get the product
      const updatedStock = product.stock - quantities[i]; // Calculate the updated stock
      const updatedBoughtCount = product.bought_count + quantities[i]; // Calculate the updated amount this product has been bought by all customers

      console.log(`Updating stock for product ID ${product.id}. Current stock: ${product.stock}, Quantity to remove: ${quantities[i]}`);
      // Update the stock of the product in the database
      await Product.prototype.modifyProduct(product.id, { stock: updatedStock, bought_count: updatedBoughtCount });

    }
    
    // Return the object that contains the message and the result flag
    const message = "Products in database updated to account for your order!";
    return { message, success: true};

  } catch (error) {
    console.error("Error processing order:", error);
    throw error;
  }
}
// Export the router
module.exports = router;
