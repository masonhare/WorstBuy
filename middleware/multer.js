/**
 * @module multer
 * @description This middleware module configures multer for handling file uploads.
 * @requires multer
 * @requires path
 * @exports {multer} upload - Configured multer middleware instance for file uploads.
 */

// Import necessary modules
const multer = require("multer");
const path = require("path");

/**
 * Configures the storage options for uploaded files using Multer's `diskStorage`.
 *
 * @function storage
 * @description Sets the destination and filename for uploaded files.
 * Files are saved to the 'uploads' directory inside the 'public' folder.
 * A unique filename is generated using the current timestamp and the file's original extension.
 *
 * @param {object} destination - object returned by the callback function cb which is used to determine the destination directory for the uploaded files.
 * @param {object} filename -  object returned by the callback function cb which is used to set the filename for the uploaded files.
 */
//cb is a callback function that multer uses to pass control back to Express after the file is saved.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../public/assets/uploads")); // Set the upload destination
  },
  filename: (req, file, cb) => {
    // Save file with a unique name
    cb(null, Date.now() + path.extname(file.originalname)); // Use timestamp to avoid filename collisions
  },
});

/**
 * Creates a multer instance with the configured storage options.
 * @constant {multer} upload
 * @description This multer instance exported from this module to be used as middleware to handle file uploads in the application.
 * It uses the `storage` configuration defined above to process uploaded files.
 */
const upload = multer({ storage: storage });

module.exports = upload; // Export the configured multer instance
