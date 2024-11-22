/**
 * @module models/product
 * @description Defines the Product model and its instance methods.
 * @requires sequelize
 * @requires sequelizeConfig
 * @exports Product - The Product model.
 */

const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/sequelizeConfig");

/**
  * @object Product - The Product model object.
  * @description Defines the Product model with instance methods.
  * @property {number} id - The product ID.
  * @property {string} name - The product's name.
  * @property {string} description - The product's description.
  * @property {number} price - The product's price.
  * @property {string} image_path - The product's image path.
  * @property {function} addProduct - Adds a new product to the database.
  * @property {function} modifyProduct - Modifies an existing product in the database.
  * @property {function} deleteProduct - Deletes a product from the database.
  */
const Product = sequelize.define(
  "products",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    image_path: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: false,
  }
);

//* Instance methods for Product model

/**
 * Adds a new product to the database if the ID is unique.
 * @async
 * @function addProduct
 * @param {object} productDetails - Contains id, name, description, price, and image_path.
 * @returns {Promise<boolean>} - True if the product was added, false if the ID already exists.
 */
Product.prototype.addProduct = async function (productDetails) {
  try {
    await Product.create(productDetails);
  } catch (error) {
    console.error("Error adding product:", error);
    throw error;
  }
};

/**
 * Modifies an existing product by ID. Updates all fields if the ID exists.
 * @async
 * @function modifyProduct
 * @param {number} productId - The ID of the product to modify.
 * @param {object} updates - Object containing the updated fields: name, description, price, image_path.
 * @returns {Promise<boolean>} - True if the product was updated, false if no product was found.
 */
Product.prototype.modifyProduct = async function (productId, updates) {
  try {
    const [updated] = await Product.update(updates, {
      where: { id: productId },
    });
    if(updated <= 0){
      console.log("Product was not updated. No changes made!");
    }
  } catch (error) {
    console.error("Error modifying product:", error);
    throw error;
  }
};

/**
 * Deletes a product by ID.
 * @async
 * @function deleteProduct
 * @param {number} productId - The ID of the product to delete.
 * @returns {Promise<boolean>} - True if the product was deleted, false if no product was found.
 */
Product.prototype.deleteProduct = async function (productId) {
  try {
    const deleted = await Product.destroy({ where: { id: productId } });
    if(deleted <= 0){
      throw new error("Product could not be deleted.");
    }
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
};




module.exports = Product