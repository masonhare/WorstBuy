/**
 * @module dbconfig
 * @description Connects through Sequelize and uses mysql2 to create a missing MySQL database.
 * @requires dotenv
 * @requires mysql2/promise
 * @requires sequelizeConfig
 * @requires seed
 * @exports verifyDatabase - Verifies the database, initializes Sequelize.
 */

require("dotenv").config();
const Mysql = require("mysql2/promise"); // Native MySQL connection

const { sequelize, checkConnectionToDB, syncModels } = require("./sequelize");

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
    try {
      await checkConnectionToDB();
    } catch (error) {
      const { host, port, database, username, password } = sequelize.config;
      if (sequelize.getDialect() !== "mysql" || error.original?.code !== "ER_BAD_DB_ERROR" || !database) {
        throw error;
      }

      const connection = await Mysql.createConnection({ host, port, user: username, password });
      try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${Mysql.escapeId(database, true)}`);
      } finally {
        await connection.end();
      }
      await checkConnectionToDB();
    }

    await syncModels();
    await seed();
  } catch (error) {
    console.error("Error verifying the database:", error);
    throw error;
  }
}

// Export the sequelize instance and the verifyDatabase function
module.exports = { verifyDatabase };
