

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const upload = require("../../middleware/multer.js"); // Multer config for file upload
require("dotenv").config();

const verifyCart = require("../../middleware/verifyCart.js");
const verifyLogin = require("../../middleware/verifyLogin.js");

//* Import models
const { User, Product } = require("../../models/index.js");

// initialize router
const router = express.Router();

// Import session configuration
const session = require("../../config/sessionConfig.js");

router.use(session);

router.use(express.static(path.join(__dirname, "public"))); // Serve static files
router.use(cookieParser());

//* Routes


router.route("/").get(verifyLogin, verifyCart, async (req, res) => {
  const loggedIn = req.isLoggedIn;
  const cartData = req.cartData || [];
  const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

  // Get the search term from the query string
  const searchTerm = req.query.shopSearch || "";
  //put new search term in the search bar
  
  try {
    // Fetch products from database
    //orm code
    const products = await Product.findAll();

    // Filter products based on the search term
    const filteredProducts = products.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    let you;
    if (loggedIn) {
      // Get user data from the request object (added by verifyLogin middleware)
      const userData = req.userData;

      you = await User.findOne({ where: { email: userData.email } });

    }

    // Render shop page with relevant data
    res.render("shopping/shop", {
      title: "Shop",
      siteName: "Worst Buy",
      filteredProducts,
      searchTerm,
      error: null,
      you, // (header.ejs)
      loggedIn, // (header.ejs)
      totalItems, // (header.ejs)
    })
  } catch (error) {
    console.error("Error fetching products:", error);
    res.render("shopping/shop", {
      title: "Shop",
      siteName: "Worst Buy",
      filteredProducts: [],
      error: "Error fetching products from the database.",
      searchTerm,
      you, // (header.ejs)
      loggedIn, // (header.ejs)
      totalItems, // (header.ejs)
    });
  }
});


router.route("/admin/add_product").post(upload.single("productImage"), async (req, res) => {
  const { product_id, name, price, sale_price, stock, description, delivery_date } = req.body;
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

    // the final parsed result of the image path which will be stored in the database
    let relativeImagePath;

    // Check if image was uploaded successfully. If not, use default image
    if (!image_path) {
      console.error("Did not get image path from upload button or user did not upload image! (/add_product:POST)");
      relativeImagePath = "/assets/uploads/default_image.png";
    }
    else {
      console.log("Unparsed image path:", image_path);

      relativeImagePath = path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");
      console.log("Relative image path:", relativeImagePath);
    }

    // Add product using ORM method
    await Product.prototype.addProduct({
      id: product_id,
      name,
      price,
      sale_price,
      description,
      stock,
      image_path: relativeImagePath,
      delivery_date
    });

    console.log("Product added successfully!");
    res.status(200).json({ message: "Product added successfully!" });

  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: error.message + " (/add_product:POST)" });
  }
});


router.route("/admin/edit_product").put(upload.single("productImage"), async (req, res) => {
  const { product_id, new_id, name, price, sale_price, stock, description, delivery_date } = req.body; //dont include image_path here, multer will handle it

  //** CRUCIAL */
  const productID = parseInt(product_id); //convert to integer for comparison

  try {
    //check if a product with the new ID exists already
    const existingProduct = await Product.findOne({
      where: { id: new_id },
      raw: true,
    });


    // check if id to update to already is used by another product other than the one we are editing
    if (existingProduct && existingProduct.id != productID) {
      console.error("Product ID already exists. Not updating product. (/edit_product:PUT)");
      return res.status(400).json({ message: "Product ID already exists. Not updating product." });
    }


    // get the product we want the current image path from
    const product = existingProduct || await Product.findOne({ where: { id: product_id }, raw: true });


    // if req.file is defined, use the new image path, otherwise use the existing image path
    const image_path = req.file ? req.file.path : product.image_path;
    const relativeImagePath = path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");

    // Update product using ORM method
    await Product.prototype.modifyProduct(product_id, {
      id: new_id,
      name,
      price,
      sale_price,
      description,
      stock,
      image_path: relativeImagePath,
      delivery_date
    });

    console.log("Product updated successfully!");
    res.status(200).json({ message: "Product updated successfully!" });
  } catch (error) {
    console.error("Error editing product:", error);
    res.status(500).json({ message: error.message + " (/edit_product:PUT)" });
  }
});

router.route("/admin/delete_product").delete(async (req, res) => {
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
