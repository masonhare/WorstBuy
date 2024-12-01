/**
 * @module cart_rt
 * @description Router for managing cart operations, including viewing, adding, updating, and clearing cart items.
 * @requires express
 * @requires path
 * @requires jsonwebtoken
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyLogin
 * @requires models
 * @exports router - The cart operations router exported to server.js.
 */

const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
require("dotenv").config(); // Load environment variables

const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken");
const verifyLogin = require("../../middleware/verifyLogin");

// Import the Product model
const { Product, User } = require("../../models");

const router = express.Router();

/**
 * Middleware to serve static files and parse cookies.
 */
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());


/**
 * Generate a cart access token.
 * @param {Array} cartData - The cart items to include in the token payload.
 * @description The access token expires in 1 day.
 * @returns {string} JWT cart access token.
 */
const generateCartAccessToken = (cartData) => {
  return jwt.sign({ cart: cartData }, process.env.CART_ACCESS_TOKEN_SECRET, { expiresIn: "1d" });
};

/**
 * Calculate the time remaining for token expiration.
 * @function calculateTimeRemaining
 * @description Breaks down the time remaining in seconds into days, hours, minutes, and seconds.
 * @param {number} timeInSecondsLeft - Time left in seconds.
 * @returns {Object} Time remaining broken down into days, hours, minutes, and seconds.
 */
function calculateTimeRemaining(timeInSecondsLeft) {
  const days = Math.floor(timeInSecondsLeft / (24 * 60 * 60));
  const hours = Math.floor((timeInSecondsLeft % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((timeInSecondsLeft % (60 * 60)) / 60);
  const seconds = timeInSecondsLeft % 60;
  return { days, hours, minutes, seconds };
}


//* utility function to update cart data with the latest fields from the database
async function updateCart(cartData) {
  try {
        let updatedCartData = [];
        // Refresh the cart data prices with the latest sale_price from the database
        for (const item of cartData) {
          const product = await Product.findOne({ where: { id: item.productId } });
    
          if (product) {
            if(product.stock == 0){
              console.log(`Product ${item.name} stock is 0. Removing from cart data.`);
              continue;
            }
            if(product.stock < item.quantity){
              console.log(`Product ${item.name} stock is less than quantity in cart. Removing from cart data.`);
              //remove the quantity that is more than stock
              item.quantity = product.stock;
            }
            // update all fields
            item.name = product.name;
            item.price = product.sale_price;
            item.image_path = product.image_path;
            updatedCartData.push(item);

          }
          else {
            console.log(`Product ${item.name} not found in database. Removing from cart data.`);
            // do not push the item to the updated cart data
          }
        }
        console.log("Cart Data updated successfully (updateCart)");
        return updatedCartData;
  } catch (error) {
    throw new error("Error updating prices in cart data: (updateCart) ", error);
  }
}

//* Routes

/**
 * GET /cart
 * @function get
 * @description GET request; Full Route: (/cart). Renders the cart page, displaying cart items and total price.
 * @param {function} verifyLogin - Middleware to verify user login status.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the cart page with cart details.
 */
router.route("/").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  let cartData = req.cartData || [];

  // update cart data with the latest fields from the database
  cartData = await updateCart(cartData);


  // generate new token with updated cart data
  const accessToken = generateCartAccessToken(cartData);
  res.cookie("cartAccessToken", accessToken, { httpOnly: true });


  const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartData.reduce((sum, item) => sum + item.quantity * parseFloat(item.price), 0);
  const loggedIn = req.isLoggedIn;

  let you;

  if (loggedIn) {
    const email = req.userData.email;
    you = await User.findOne({ where: { email } });
  }


  res.render("shopping/cart", {
    siteName: "Worst Buy",
    cartData,
    totalPrice,
    you, // (header.ejs)
    loggedIn, // (header.ejs)
    totalItems, // (header.ejs)
  });
});

/**
 * GET /cart/token_status
 * @function get
 * @description  GET request; Full Route: (/cart/token_status). Checks the expiration time of the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with token expiration details or an error message.
 */
router.route("/token_status").get(verifyCartAccessToken, (req, res) => {
  //* verifyCartAccessToken middleware is used only to generate empty cart token and store in cookie to prevent error in this route
  const accessToken = req.cookies.cartAccessToken;

  try {
    const accessTokenPayload = jwt.verify(accessToken, process.env.CART_ACCESS_TOKEN_SECRET, { complete: true });
    const currentTime = Math.floor(Date.now() / 1000);
    const accessTokenSecondsLeft = accessTokenPayload.payload.exp ? accessTokenPayload.payload.exp - currentTime : 0;
    const accessTokenTimeRemaining = calculateTimeRemaining(accessTokenSecondsLeft);

    const accessExpirationText = `Cart Access Token Expires In: ${accessTokenTimeRemaining.days} days ${accessTokenTimeRemaining.hours} hours ${accessTokenTimeRemaining.minutes} minutes ${accessTokenTimeRemaining.seconds} seconds`;

    return res.status(200).json({ accessExpirationText });
  } catch (err) {
    console.error("Error checking cart access token status: ", err);
    return res.status(403).json({ message: "Invalid cart access token. Cannot display time remaining." });
  }
});

/**
 * GET /cart/cartItems
 * @function get
 * @description GET request; Full Route: (/cart/cartItems). Returns the cart items as a JSON object.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with cart items.
 */
router.route("/cartItems").get(verifyCartAccessToken, (req, res) => {
  try {
    const cartData = req.cartData || [];
    res.status(200).json({ cartData }); //return cart items as JSON object
  } catch (err) {
    console.error("Error getting cart items: ", err);
    res.status(400).json({ message: "Error getting cart items: " + err });
  }
});

/**
 * POST /cart/add
 * @function post
 * @description POST request; Full Route: (/cart/add). Adds an item to the cart and returns the updated cart.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success message and the updated cart.
 */
router.route("/add").post(verifyCartAccessToken, async (req, res) => {
  const { productId, name, quantity, price, image_path } = req.body;
  const floatPrice = parseFloat(price);
  let cartData = req.cartData || [];

  


  try {
    const existingItem = cartData.find((item) => item.productId === productId); // Check if item already exists in cart

    // find the corresponding product in the database to get its stock
    const product = await Product.findOne({ where: { id: productId } });
    if (!product) {
      console.error("Product to add to cart does not exist in database anymore! (productId: ", productId, ")");
      return res.status(400).json({ message: "Product does not exist in database anymore!" });
    }
    const stock = product.stock;

    // Check if item already exists in cart
    if (existingItem) {
      const updatedQuantity = existingItem.quantity + quantity; //calculate sum of item quantity in cart and new quantity to add
      console.log("Stock: ", stock, " UpdatedQuantity: ", updatedQuantity);
      // Check if updated quantity exceeds stock
      if (updatedQuantity > stock) {
        return res.status(400).json({ message: "Can't add to cart: The quantity of this item in the cart would exceed the stock!" });
      }
      existingItem.quantity = updatedQuantity; //just update quantity field of existing item in cart array
    }
    // If item does not exist in cart
    else {
      // Check if quantity exceeds stock
      if (quantity > stock) {
        return res.status(400).json({ message: "Can't add to cart: The quantity of this item in the cart would exceed the stock!" });
      }
      cartData.push({ productId, name, quantity, price: floatPrice, image_path }); //* removed stock field
    }

    const accessToken = generateCartAccessToken(cartData); //generate new token with updated cart data
    res.cookie("cartAccessToken", accessToken, { httpOnly: true }); //set new token in cookie
    console.log("Item added to cart successfully");
    res.status(200).json({ message: "Item added to cart successfully", cartData });
  } catch (err) {
    console.error("Error adding item to cart: ", err);
    res.status(400).json({ message: "Error adding item to cart: " + err });
  }
});

/**
 * PUT /cart/update
 * @function put
 * @description PUT request; Full Route: (/cart/update). Updates the quantity of an item in the cart and returns the updated cart.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success message and the updated cart.
 */
router.route("/update").put(verifyCartAccessToken, async (req, res) => {
  const { productId, quantity } = req.body;
  let cartData = req.cartData || [];
  

  try {
    // find the corresponding product in the database to get its stock
    const product = await Product.findOne({ where: { id: productId } });
    if (!product) {
      console.error("Product in cart to update quantity for does not exist in database anymore! (productId: ", productId, ")");
      return res.status(400).json({ message: "Product in cart does not exist in database anymore!" });
    }
    const stock = product.stock;


    console.log("Quantity: ", quantity, " Stock: ", stock);
    if (quantity > stock) {
      return res.status(400).json({ message: "Quantity to update to exceeds stock" });
    }


    const existingItem = cartData.find((item) => item.productId === productId);
    if (existingItem) {
      console.log(`Updating quantity of item with productId: ${productId} to ${quantity}`);
      existingItem.quantity = quantity;
    }
    else {
      console.error("Item to update quantity for does not exist in cart! (productId: ", productId, ")");
      return res.status(400).json({ message: "Item to update quantity for does not exist in cart!" });
    }

    const accessToken = generateCartAccessToken(cartData);
    res.cookie("cartAccessToken", accessToken, { httpOnly: true });
    res.status(200).json({ message: "Cart updated successfully", cartData });
  } catch (err) {
    console.error("Error updating cart: ", err);
    res.status(400).json({ message: "Error updating cart: " + err });
  }
});

/**
 * DELETE /cart/remove
 * @function delete
 * @description DELETE request; Full Route: (/cart/remove). Removes an item from the cart and returns the updated cart.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success message and the updated cart.
 */
router.route("/remove").delete(verifyCartAccessToken, (req, res) => {
  const { productId } = req.body;
  let cartData = req.cartData || [];

  try {
    cartData = cartData.filter((item) => item.productId != productId); //remove item from cartData array
    const accessToken = generateCartAccessToken(cartData);
    res.cookie("cartAccessToken", accessToken, { httpOnly: true });
    res.status(200).json({ message: "Item removed from cart successfully", cartData });
  } catch (err) {
    console.error("Error removing item from cart: ", err);
    res.status(400).json({ message: "Error removing item from cart: " + err });
  }
});

/**
 * DELETE /cart/clear
 * @function delete
 * @description DELETE request; Full Route: (/cart/clear). Clears all items from the cart and returns the empty cart.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success message and the empty cart.
 */
router.route("/clear").delete(verifyCartAccessToken, (req, res) => {

  try {
    const accessToken = generateCartAccessToken([]); //generate new token with empty cart data
    res.cookie("cartAccessToken", accessToken, { httpOnly: true });
    console.log("Cart cleared successfully (/cart/clear)");
    return res.status(200).json({ message: "Cart cleared successfully" });
  } catch (err) {
    console.error("Error clearing cart: ", err);
    return res.status(400).json({ message: "Error clearing cart: " + err });
  }
});

module.exports = router;
