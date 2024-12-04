/**
 * @module models/index
 * @description This module is used to export all models.
 * @requires User
 * @requires Product
 * @exports User - The User model.
 * @exports Product - The Product model.
 */

const User = require('./user'); // User model
const Product = require('./product'); // Product model
const Visitor = require('./visitor'); // Visitor model
// Add any other models here


module.exports = {
  User,
  Product,
  Visitor,
  // Export other models
};
