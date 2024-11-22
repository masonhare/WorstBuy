/**
 * @module emailController
 * @description This module handles sending emails using Nodemailer.
 * It exports the `send` function which sends transactional emails via SMTP.
 * @requires nodemailer
 * @requires dotenv
 * @exports {function} send - Sends an email using Nodemailer.
 */

// Import Nodemailer for sending emails
const nodemailer = require("nodemailer");
// import environment variables
require("dotenv").config();

/**
 * Create a transporter object using SMTP settings.
 * This example uses Gmail's SMTP server, but you can adjust it for other services (e.g., Sendinblue's SMTP).
 */
let transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT , 
    secure: true, 
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS 
    },
    tls: {
        rejectUnauthorized: false, //** Allow self-signed certificates
      },
    
  });
/**
 * Sends a transactional email using Nodemailer.
 * @function send
 * @description This function sends an email using the Nodemailer transporter object.
 * @param {object} emailData - The email data object containing the details of the email.
 * @param {string} emailData.sender - The sender's email address.
 * @param {string} emailData.to - The recipient's email address.
 * @param {string} emailData.subject - The subject of the email.
 * @param {string} emailData.htmlContent - The HTML content of the email.
 * @param {string} emailData.textContent - The plain text content of the email.
 * @returns {Promise} Resolves with the response if the email is sent successfully.
 * @throws {Error} Throws an error if the email could not be sent.
 */
send = async (emailData) => {
  try {
    // Send the email using Nodemailer
    const info = await transporter.sendMail({
      from: emailData.sender, // sender address
      to: emailData.to, // recipient address
      subject: emailData.subject, // Subject line
      html: emailData.htmlContent, // HTML body
      text: emailData.textContent, // Plain text body (optional)
    });
    console.log("Email sent successfully: ", info);
  } catch (error) {
    console.error("Error sending email: ", error);
    throw error; // Throw the error to the calling function
  }
};

// Export the send function for use in other modules
module.exports = {
  send,
};
