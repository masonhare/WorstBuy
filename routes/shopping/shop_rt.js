/**
 * @module shop_rt
 * @description Router for handling the shop page, including product search, addition, editing, and deletion functionalities.
 * @requires express
 * @requires mysql2/promise
 * @requires path
 * @requires cookie-parser
 * @requires dotenv
 * @requires ../middleware/multer
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyLogin
 * @requires ../models
 * @exports router - The shop page router exported to server.js.
 */

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const upload = require("../../middleware/multer.js"); // Multer config for file upload
require("dotenv").config();

const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken.js");
const verifyLogin = require("../../middleware/verifyLogin.js");

//* Import models
const { User, Product } = require("../../models/index.js");
const e = require("express");

// initialize router
const router = express.Router();

// Middleware setup
router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());

//* Routes

/**
 * GET /shop
 * @function get
 * @description GET request; Full Route: (/shop). Renders the shop page with filtered products, cart information, and admin status.
 * @param {function} verifyLogin - Middleware to verify the user's login status.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the shop page with filtered products, cart information, and admin status.
 */
router.route("/").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  let searchTerm = req.query.search || ""; // Get search term
  const loggedIn = req.isLoggedIn;
  const cartData = req.cartData || [];
  const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

  // Get the user's email address
  const email = req.userData ? req.userData.email : "email undefined";

  // isAdmin determines whether the ejs renders the admin data on the profile page or not
  let isAdmin;

  try {
    // Fetch products from database
    //orm code
    const products = await Product.findAll();

    // Filter products based on the search term
    const filteredProducts = products.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loggedIn) {
      // Get user data from the request object (added by verifyLogin middleware)
      const userData = req.userData;

      // Check if user is an admin (the query will return an empty array if the user is not an admin)
      //orm code
      const user = await User.findAll({ where: { email: userData.email, is_admin: 1 } });

      //user.length > 0 means in the database there is a user with the email and has is_admin = 1
      isAdmin = user.length > 0;

      if (!isAdmin) {
        console.log("User is logged in but not an admin.");
      } else {
        console.log("User is logged in and is an admin.");
      }
    }

    // Render shop page with relevant data
    res.render("shopping/shop", {
      title: "Shop",
      siteName: "Worst Buy",
      products: filteredProducts,
      searchTerm,
      isAdmin,
      loggedIn, // (header.ejs)
      email, // (header.ejs)
      totalItems,
      error: null,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.render("shopping/shop", {
      title: "Shop",
      siteName: "Worst Buy",
      products: [],
      searchTerm,
      isAdmin,
      loggedIn,
      totalItems,
      error: "Error fetching products from the database.",
    });
  }
});

/**
 * POST /shop/add_product
 * @function post
 * @description POST request; Full Route: (/shop/add_product). Adds a new product to the database.
 * @param {function} upload.single - Multer middleware to upload a single file.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success or error message.
 * @throws {Error} Image upload failed, please try again.
 * @throws {Error} Error adding product.
 */
router.route("/add_product").post(upload.single("productImage"), async (req, res) => {
  const { product_id, name, price, stock, description } = req.body;
  const image_path = req.file ? req.file.path : null;

  try {
    // Check if product with given ID exists already
    const existingProduct = await Product.findOne({
      where: { id: product_id },
    });

    if (existingProduct) {
      console.error("Product ID already exists. Not adding product. (/add_product:POST)");
      return res.status(400).json({ message: "Product ID already exists. Not adding product." });
    }

    // Check if image was uploaded successfully
    if (!image_path) {
      console.error("Image upload failed, did not get image path (/add_product:POST)");
      return res.status(400).json({ message: "Image upload failed, did not get image path" });
    }

    console.log("Unparsed image path:", image_path);
    const relativeImagePath = "/" + path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");
    console.log("Relative image path:", relativeImagePath);

    // Add product using ORM method
    await Product.prototype.addProduct({
      id: product_id,
      name: name,
      price: price,
      description: description,
      stock: stock,
      image_path: relativeImagePath,
    });

    console.log("Product added successfully!");
    res.status(200).json({ message: "Product added successfully!" });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: error.message + " (/add_product:POST)" });
  }
});

/**
 * PUT /shop/edit_product
 * @function put
 * @description PUT request; Full Route: (/shop/edit_product). Edits an existing product in the database.
 * @param {function} upload.single - Multer middleware to upload a single file.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success or error message.
 * @throws {Error} Product to update not found in database.
 * @throws {Error} Product could not update.
 */
router.route("/edit_product").put(upload.single("productImage"), async (req, res) => {
  const { product_id, new_id, name, price, stock, description } = req.body; //dont include image_path here, multer will handle it

  //** CRUCIAL */
  const productID = parseInt(product_id); //convert to integer for comparison

  try {
    //check if product with the new ID exists already
    const existingProduct = await Product.findOne({
      where: { id: new_id },
      raw: true,
    });

    // If no product exists with the new ID (proceed with update)
    if (!existingProduct) {
      console.log("No conflicts with new ID in database. Proceeding with update.");
    }
    else {
      console.log('existingProduct.id: ', existingProduct.id, 'product_id: ', productID);
      if (existingProduct.id === productID) {
        console.log("The existing product in database is the one we are editing. Proceeding with update.");
      }
      else {
        console.error("Product ID already exists and it's not the one we are editing. Not updating product. (/edit_product:PUT)");
        return res.status(400).json({ message: "Product ID already exists and it's not the one we are editing. Not updating product." });
      }
    }



    // get the product we want the current image path from
    const product = existingProduct || await Product.findOne({ where: { id: product_id }, raw: true });


    // if req.file is defined, use the new image path, otherwise use the existing image path
    const image_path = req.file ? req.file.path : product.image_path;
    const relativeImagePath = path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");

    // Update product using ORM method
    await Product.prototype.modifyProduct(product_id, {
      id: new_id,
      name: name,
      price: price,
      description: description,
      stock: stock,
      image_path: relativeImagePath,
    });

    console.log("Product updated successfully!");
    res.status(200).json({ message: "Product updated successfully!" });
  } catch (error) {
    console.error("Error editing product:", error);
    res.status(500).json({ message: error.message + " (/edit_product:PUT)" });
  }
});

/**
 * DELETE /shop/delete_product
 * @function delete
 * @description DELETE request; Full Route: (/shop/delete_product). Deletes an existing product from the database.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {Response} JSON object with a success or error message.
 * @throws {Error} Product to delete does not exist in DB.
 * @throws {Error} Error deleting product.
 */
router.route("/delete_product").delete(async (req, res) => {
  const { product_id } = req.body;

  try {
    // Check if product with given ID exists already
    const productToDelete = await Product.findOne({
      where: { id: product_id },
    });

    if (!productToDelete) {
      console.error("Product to delete does not exist anymore in DB (/delete_product:DELETE). Refresh the page.");
      return res.status(404).json({ message: "Product to delete does not exist anymore in DB. Refresh the page" });
    }
    // Delete product
    await Product.prototype.deleteProduct(product_id);

    console.log("Product deleted successfully!");
    res.status(200).json({ message: "Product deleted successfully!" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: error.message + " (/delete_product:DELETE)" });
  }
});

// Export the router object
module.exports = router;
