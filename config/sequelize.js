/**
 * @module config/sequelize
 * @description sets up connection to sequelize and db. Used to export the connection to other modules.
 * @requires Sequelize
 * @requires dotenv
 * @exports sequelize - the connection to the db
 */

const { Sequelize } = require("sequelize");
require("dotenv").config();

/**
 * @type {Sequelize}
 * @description Sequelize instance to interact with the database.
 * @global
 */
const sqlitePath = process.env.SQLITE_PATH;
const sequelize = sqlitePath
    ? new Sequelize({
        dialect: 'sqlite',
        storage: sqlitePath,
        dialectModule: require('./node-sqlite'),
        logging: false,
    })
    : new Sequelize(
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        database: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        dialect: 'mysql',
        logging: false,
    });

/**
 * Syncs models to the database.
 * @async
 * @function syncModels
 * @returns {Promise<void>}
 */
// Sync all models
async function syncModels() {
    await sequelize.sync({ force: false })  // `force: false` ensures that tables aren't dropped to prevent loss of data
      .then(async () => {
        console.log("Database synchronized with sequelize models.");
      })
      .catch((error) => {
        console.error("Error with synchronizing database to sequelize models:", error);
        throw error; //propagate the error back to the caller
      });
}

/**
 * @async
 * @function checkConnectionToDB
 * @description Checks the connection between sequelize instance and the database.
 * @returns {Promise<void>}
 */
async function checkConnectionToDB() {
    await sequelize.authenticate();
    console.log("Connection between sequelize instance and database has been established successfully.");
}


module.exports = { sequelize, checkConnectionToDB, syncModels };
