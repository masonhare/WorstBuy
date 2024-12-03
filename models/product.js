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
  * @property {number} stock - The product's stock quantity.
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
      validate: {
        min: 0, // Ensures id cannot be negative
      },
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
    sale_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0, // Ensures sale_price cannot be negative
      },
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0, // Ensures stock cannot be negative
      },
    },
    image_path: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    bought_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0, // Ensures bought_count cannot be negative
      },
    },
    delivery_date: { //estimated delivery date for each product
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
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
    console.log("Adding product:", productDetails);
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
    // Update the product with the given ID. updates is an object with the fields to update. it does not have to contain all fields.
    console.log("Updating product:", productId, "with updates:", updates);
    const [updated] = await Product.update(updates, {
      where: { id: productId },
    });
    if (updated <= 0) {
      console.log("Product was not updated. No changes made!");
    }
    console.log("Product updated successfully!");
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
    console.log("Deleting product:", productId);
    const deleted = await Product.destroy({ where: { id: productId } });
    if (deleted <= 0) {
      throw new error("Product could not be deleted.");
    }
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
};




module.exports = Product