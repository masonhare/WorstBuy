/**
 * @module seed
 * @description This module is used to seed the database with default data if no data is found.
 * @requires User
 * @requires Product
 * @exports seed - A function to seed the database with default data.
 *
 */

// Import the User and Product models
const { User, Product } = require('../models');


async function seed() {
    try {
        // Seed the database with default data if no data is found
        await seedUsers();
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
            await User.create({
                name: 'Admin Name',
                email: 'admin@example.com',
                password: 'adminpassword',  // Make sure to hash the password before adding
                is_admin: true,
            });

            // Default Client User
            await User.create({
                name: 'Client Name',
                email: 'client@example.com',
                password: 'clientpassword',  // Make sure to hash the password before adding
                is_admin: false,
            });
        } else {
            console.log("Users already exist in the database. No default users added.");
        }
    } catch (error) {
        console.error("Error populating user table:", error);
        throw error; //propagate the error back to the caller
    }
}

async function seedProducts() {
    // Check if there are products in the products table
    try {
      const productCount = await Product.count();
  
      if (productCount === 0) {
        console.log("No products found, adding default products... (seeding)");
  
        // Default Product
        await Product.create({
          id: 1,
          name: 'Sample Product',
          description: 'This product has been generated automatically by the server.',
          price: 6999.99,
          sale_price: 5999.99,
          stock: 100,
          image_path: '/assets/uploads/default_image.png',
          delivery_date: new Date(2024, 11, 31, 23, 59, 59), // months are 0-indexed
        });
  
      }
      else {
        console.log("Products already exist in the database. No default products added.");
      }
    } catch (error) {
      console.error("Error populating product table:", error);
      throw error;
    }
  }

module.exports = seed;
