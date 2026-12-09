/**
 * @module seed
 * @description This module is used to seed the database with default data if no data is found.
 * @requires User
 * @requires Product
 * @exports seed - A function to seed the database with default data.
 *
 */

// Import the User and Product models
const { Transaction } = require('sequelize');
const { User, Product } = require('../models');

const starterProduct = {
  id: 1,
  name: 'Sample Product',
  description: 'This product has been generated automatically by the server.',
  price: 6999.99,
  sale_price: 5999.99,
  stock: 100,
  bought_count: 0,
  image_path: '/assets/uploads/default_image.png',
};

const demoCatalog = [
  { id: 101, name: 'Classic White Toilet', description: 'White ceramic toilet with a traditional tank and matching seat.', price: 249.99, sale_price: 179.99, stock: 18, bought_count: 36, image_path: '/assets/demo/classic-toilet.jpg' },
  { id: 102, name: 'Compact Low-Profile Toilet', description: 'A compact toilet with a low tank for smaller bathrooms.', price: 329.99, sale_price: 259.99, stock: 11, bought_count: 23, image_path: '/assets/demo/compact-toilet.jpg' },
  { id: 103, name: 'Bathroom Vanity with Sink', description: 'A vanity with an inset sink and drawers for everyday storage.', price: 549.99, sale_price: 449.99, stock: 7, bought_count: 14, image_path: '/assets/demo/vanity.jpg' },
  { id: 104, name: 'Modern Bathroom Faucet', description: 'A single-handle faucet for a bathroom sink.', price: 109.99, sale_price: 79.99, stock: 24, bought_count: 42, image_path: '/assets/demo/faucet.jpg' },
  { id: 105, name: 'Lighted Bathroom Mirror', description: 'A wall-mounted bathroom mirror with built-in lighting.', price: 149.99, sale_price: null, stock: 16, bought_count: 31, image_path: '/assets/demo/mirror.jpg' },
];


async function seed() {
  try {
    // Seed the database with default data if no data is found
    if (!process.env.SQLITE_PATH) await seedUsers();
    await seedProducts();
  } catch (error) {
    console.error("Error seeding the database:", error);
  }
}

//* helper functions to seed the database

async function seedUsers() {
  try {
    const userCount = await User.count();

    if (userCount === 0) {
      console.log("No users found, adding default admin and client... (seeding)");

      // Default Admin User
      const defaultAdmin = {
        name: 'Admin Name',
        email: 'admin@example.com',
        password: 'adminpassword',  // Make sure to hash the password before adding
        is_admin: true,
      };
      await User.prototype.addUser(defaultAdmin);

      // Default Client User
      const defaultClient = {
        name: 'Client Name',
        email: 'client@example.com',
        password: 'clientpassword',  // Make sure to hash the password before adding
        is_admin: false,
      };
      await User.prototype.addUser(defaultClient);

    } else {
      console.log("Users already exist in the database. No default users added.");
    }
  } catch (error) {
    console.error("Error populating user table:", error);
    throw error; //propagate the error back to the caller
  }
}

async function seedProducts() {
  if (Product.sequelize.getDialect() !== 'sqlite') {
    if (await Product.count() === 0) await Product.prototype.addProduct(starterProduct);
    return;
  }

  await Product.sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async (transaction) => {
    const count = await Product.count({ transaction });
    if (count > 1) return;
    if (count === 1) {
      // Upgrade only the original, untouched local starter catalog.
      const removed = await Product.destroy({ where: starterProduct, transaction });
      if (removed === 0) return;
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    await Product.bulkCreate(demoCatalog.map(product => ({
      ...product,
      delivery_date: deliveryDate,
    })), { transaction });
  });
}


module.exports = seed;
