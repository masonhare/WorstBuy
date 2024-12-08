/**
 * @module dbconfig
 * @description Verifies the database and applies the schema using Sequelize, but uses a native SQL connection for database existence checks.
 * @requires dotenv
 * @requires mysql2/promise
 * @requires sequelizeConfig
 * @requires seed
 * @exports verifyDatabase - Verifies the database, initializes Sequelize.
 */

require("dotenv").config();
const Mysql = require("mysql2/promise"); // Native MySQL connection

// Initialize sequelize instance by sequelizeConfig.js
let { checkConnectionToDB, syncModels } = require("./sequelize");

// Import the seed function to populate the tables with default data
const seed = require("../scripts/seed");


/**
 * Verifies if the database exists and creates it if not, then initializes Sequelize.
 * @async
 * @function verifyDatabase
 * @throws {Error} If database verification or Sequelize initialization fails.
 */
async function verifyDatabase() {
  try {
    console.log("Checking if the database exists...");

    // Create a temporary MySQL connection to just see if the worstbuy database exists
    const connection = await Mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
    });

    // Check if the database exists
    const [databaseList] = await connection.query("SHOW DATABASES");
    const databaseExists = databaseList.some(row => row.Database === process.env.DB_NAME);

    if (!databaseExists) {
      console.log(`Database ${process.env.DB_NAME} does not exist. Creating it now...`);
      await connection.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log(`Database ${process.env.DB_NAME} created successfully.`);
    } else {
      console.log(`Database ${process.env.DB_NAME} already exists.`);
    }
    // Close the native MySQL connection
    await connection.end();

    //* sequelize setup (imported from sequelizeConfig.js)

    // Check sequelize connection to database
    await checkConnectionToDB(); // from sequelizeConfig.js
    await syncModels(); // from sequelizeConfig.js
    await seed(); //* from seed.js (fill empty tables with default data)



  } catch (error) {
    console.error("Error verifying the database:", error);
    throw error;
  }
}

// Export the sequelize instance and the verifyDatabase function
module.exports = { verifyDatabase };
