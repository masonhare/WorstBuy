/**
 * @module auth_rt
 * @description Main router for user authentication backend, HTML rendering, and token handling (access/refresh).
 * @requires express
 * @requires mysql2/promise
 * @requires path
 * @requires jsonwebtoken
 * @requires cookie-parser
 * @requires bcrypt
 * @requires dotenv
 * @requires bcrypt
 * @requires sequelize
 * @requires ../middleware/verifyLogin
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyResetPasswordToken
 * @requires ../models
 * @requires ../utils/sendEmail
 * @exports router - The authentication router exported to server.js.
 */

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
require("dotenv").config();
const crypto = require("crypto");

const verifyLogin = require("../../middleware/verifyLogin");
const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken");
const verifyResetPasswordToken = require("../../middleware/verifyResetPasswordToken");

//* import models
const { User } = require("../../models");

//* import sendEmail (for password reset)
const { send } = require("../../utils/sendEmail");


// initialize the router
const router = express.Router();

/**
 * Middleware to serve static files and parse cookies.
 */
router.use(express.static(path.join(__dirname, "public")));
router.use(cookieParser());

/**
 * Create a database connection pool.
 * @type {mysql.Pool}
 * @description The pool is used to query the database asynchronously.
 */

/**
 * Generate an access token.
 * @param {Object} userData - User object to include in the token payload.
 * @description The access token expires in 1 minute.
 * @returns {string} JWT access token.
 */
function generateAccessToken(userData) {
  return jwt.sign(userData, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "1m" });
}

/**
 * Generate a refresh token.
 * @param {Object} userData - User object to include in the token payload.
 * @description The refresh token expires in 1 day.
 * @returns {string} JWT refresh token.
 */
function generateRefreshToken(userData) {
  return jwt.sign(userData, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "1d" });
}

/**
 * Calculate time remaining for a token to expire.
 * @function calculateTimeRemaining
 * @description Breaks down the time remaining in seconds into days, hours, minutes, and seconds.
 * @param {number} timeInSecondsLeft - Time left in seconds.
 * @returns {Object} Time remaining broken down into days, hours, minutes, and seconds.
 */
function calculateTimeRemaining(timeInSecondsLeft) {
  const days = Math.floor(timeInSecondsLeft / (24 * 60 * 60));
  const hours = Math.floor((timeInSecondsLeft % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((timeInSecondsLeft % (60 * 60)) / 60);
  const seconds = timeInSecondsLeft % 60;
  return { days, hours, minutes, seconds };
}

// Routes

//* Main auth route
/**
 * GET /auth
 * @function get
 * @description GET request; Full Route: (/auth). Redirects logged-in users to the profile page.
 * @param {function} verifyLogin - Middleware to verify user login.
 * @param {function} verifyCartAccessToken - Middleware to verify cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the auth page with login/register options.
 */
router.route("/")
  .get(verifyLogin, verifyCartAccessToken, (req, res) => {
    if (req.isLoggedIn) {
      console.log("Already logged in! Redirecting to profile.");
      return res.redirect("/myprofile");
    }

    const loggedIn = req.isLoggedIn;
    const email = req.userData ? req.userData.email : "email undefined";
    const cartData = req.cartData || [];
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

    res.render("account/auth", {
      title: "Login/Register",
      siteName: "Worst Buy",
      loggedIn, // (header.ejs)
      email, // (header.ejs)
      totalItems, // (header.ejs)
    });
  });

//* Auth Token status route
/**
 * GET /auth/token_status
 * @function get
 * @description GET request; Full Route: (/auth/token_status). Checks the status of the access and refresh tokens.
 * @param {Request} req - Express Request object
 * @param {Response} res - Express Response object
 * @returns {Response} JSON object with token expiration details.
 * @returns {response} JSON object with a message if the tokens are invalid.
 * 
 */
router.route("/token_status")
  .get((req, res) => {
    const accessToken = req.cookies.userAccessToken;
    const refreshToken = req.cookies.userRefreshToken;

    // Check if the tokens exist
    if (!accessToken || !refreshToken) {
      console.log("Auth access or Refresh token does not exist. Cannot check token statuses. (/token_status:GET)");
      return res.status(201).json({ message: "Auth access or Refresh token does not exist. Cannot check token statuses." });
    }

    try {
      //gets the payload of the access token
      let accessTokenPayload;
      let refreshTokenPayload;
      try {
      accessTokenPayload = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, { complete: true });
      refreshTokenPayload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, { complete: true });
      } catch (err) {
        console.error("Auth refresh or access token expired. Cannot display token statuses (/token_status:GET)", err);
        return res.status(201).json({ message: "Auth refresh or access token expired. Cannot display token statuses." });
      }
      
      const currentTime = Math.floor(Date.now() / 1000);
      const accessTokenSecondsLeft = accessTokenPayload.payload.exp ? accessTokenPayload.payload.exp - currentTime : 0;
      const refreshTokenSecondsLeft = refreshTokenPayload.payload.exp ? refreshTokenPayload.payload.exp - currentTime : 0;

      const accessTokenTimeRemaining = calculateTimeRemaining(accessTokenSecondsLeft);
      const refreshTokenTimeRemaining = calculateTimeRemaining(refreshTokenSecondsLeft);

      const accessExpirationText = `Auth Access Token Expires In: ${accessTokenTimeRemaining.days} days ${accessTokenTimeRemaining.hours} hours ${accessTokenTimeRemaining.minutes} minutes ${accessTokenTimeRemaining.seconds} seconds`;
      const refreshExpirationText = `Auth Refresh Token Expires In: ${refreshTokenTimeRemaining.days} days ${refreshTokenTimeRemaining.hours} hours ${refreshTokenTimeRemaining.minutes} minutes ${refreshTokenTimeRemaining.seconds} seconds`;

      console.log(accessExpirationText);
      console.log(refreshExpirationText);

      res.status(200).json({
        accessExpiration: accessExpirationText,
        refreshExpiration: refreshExpirationText,
      });
    } catch (err) {
      console.error("Error while logging auth token statuses. (/token_status:GET)", err);
      res.status(400).json({ message: "Error while logging auth token statuses. " + err.message });
    }
  });

//* Token restart route
/**
 * PUT /auth/restart_token
 * @function put
 * @description PUT request; Full Route: (/auth/restart_token). Refreshes the access token if the refresh token is valid.
 * @param {function} verifyLogin - Middleware to verify user login.
 * @param {Request} req - Express Request object
 * @param {Response} res - Express Response object
 * @returns {Response} JSON object with a message indicating the token refresh status.
 * @returns {Response} JSON object with a message if the refresh token is invalid.
 * 
 */

router.route("/restart_token")
  .put(verifyLogin, async (req, res) => {
    const refreshToken = req.cookies.userRefreshToken;
    const loggedIn = req.isLoggedIn;

    try { // Try to verify the refresh token

      if(!refreshToken) {
        console.log("Re-login required to refresh Auth access token. (/restart_token:POST)");
        return res.status(201).json({ message: "Re-login required to refresh Auth access token." });
      }

      const userData = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET); // Verify the refresh token

      if (loggedIn) { // verify the access token
        console.log("Auth Access token is still valid, no action taken. (/restart_token:PUT)");
        return res.status(200).json({ message: "Auth Access token is still valid, no action taken." }); // Access token is still valid
      }
      // If access token is invalid
      const newAccessToken = generateAccessToken({ email: userData.email });
      res.cookie("userAccessToken", newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 1 * 60 * 1000,
      });

      console.log("Auth Access token refreshed. (/restart_token:POST)");
      res.status(202).json({ message: "Auth Access token refreshed." });

    } catch (err) { // If refresh token is invalid
      console.log("Error occurred while verifying auth token for restart: (/restart_token:PUT) ", err);
      res.status(400).json({ message: "Error occurred while verifying auth token for restart: " + err.message });
    }
  });

//* Login request route
/**
* POST /auth/login_request
* @function post
* @description POST request; Full Route: (/auth/login_request). Handles login
* @param {Request} req - Express Request object
* @param {Response} res - Express Response object
* @returns {Response} JSON object with a message indicating the login status.
* @returns {Response} JSON object with a message if the login fails.
* @returns {errorResponse} JSON object with a message if there is a database error.
*/
router.route("/login_request")
  .post(async (req, res) => {
    const { email, password } = req.body; // Get email and password from request body

    try {

      // Find user by email using ORM
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(201).json({ message: "Account not registered" });
      }

      const correctPassword = await bcrypt.compare(password, user.password);
      if (!correctPassword) {
        return res.status(202).json({ message: "Wrong password" });
      }

      // Generate tokens
      const accessToken = generateAccessToken({ email: user.email });
      const refreshToken = generateRefreshToken({ email: user.email });

      //* Set cookies
      res.cookie("userAccessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 1 * 60 * 1000,
      });
      res.cookie("userRefreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000,
      });

      console.log("Login successful!");
      res.status(200).json({ message: "Login successful!" });

    } catch (error) {
      console.error("Database error: ", error);
      res.status(500).json({ message: error.message });
    }
  });

//* Register request route
/**
 * POST /auth/register_request
 * @function post
 * @description POST request; Full Route: (/auth/register_request). Handles registration.
 * @param {Request} req - Express Request object
 * @param {Response} res - Express Response object
 * @returns {Response} JSON object with a message indicating the registration status.
 * @returns {Response} JSON object with a message if the email is already registered.
 * @returns {errorResponse} JSON object with a message if there is a database error.
 */
router.route("/register_request")
  .post(async (req, res) => {
    const { email, password } = req.body;

    try {
      // check if user object email already exists in the database
      const userExists = await User.findOne({ where: { email } });
      if (userExists) {
        return res.status(201).json({ message: "Email already registered" });
      }

      // Create a user object with the provided data
      const userDetails = {
        email: email,
        password: password, // Will be hashed in the User model before saving
        is_admin: false,
        admin_code: null,
      };

      // Use the addUser method from the User model to add the user
      await User.prototype.addUser(userDetails);

      res.status(200).json({ message: "Registration successful!" });

    } catch (error) {
      console.error("Database error: ", error);
      res.status(500).json({ message: "Database error" });
    }
  });

/**
* POST /auth/logout
* @function post
* @description POST request; Full Route: (/auth/logout). Logs out the user by clearing access and refresh cookies.
* @param {Request} req - Express Request object.
* @param {Response} res - Express Response object.
* @returns {Response} JSON object confirming the logout status or error message.
*/
router.route("/logout").post((req, res) => {
  try {
    // Clear cookies
    res.clearCookie("userAccessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    res.clearCookie("userRefreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    console.log("Logged out and cookies cleared! (/logout:POST) "); // Log to terminal
    return res.status(200).json({ message: "Logged out and cookies cleared!" });
  } catch (error) {
    console.error("Error clearing cookies (/logout:POST):", error);
    return res
      .status(400)
      .json({ message: "Error clearing cookies. Check status of cookies" });
  }
});




// delete account. check if user is logged in, then delete account 
//* (used for delete account button only)
router.route("/delete_account").delete(verifyLogin, async (req, res) => {

  const loggedIn = req.isLoggedIn;
  if (!loggedIn) {
    console.log("Auth Access Token Expired or logged out entirely. Cannot delete account. Page should be refreshed. (/delete_account:DELETE)");
    return res.status(400).json({ message: "Auth Access Token Expired or logged out entirely. Cannot delete account. Page should be refreshed." });
  }

  try {
    // get the user id from database using email from access token
    const user = await User.findOne({ where: { email: req.userData.email } });
    if (!user) {
      console.error("User currently logged in does not exist in the database anymore. (/delete_account:DELETE)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }
    // Delete the user 
    User.prototype.deleteUser(user.id);
    console.log("Account deleted successfully. (/delete_account:DELETE)");
    return res.status(200).json({ message: "Account deleted successfully." });

  }
  catch (error) {
    console.error("Error deleting account (/delete_account:DELETE):", error);
    return res.status(400).json({ message: "Error deleting account" });
  }
});

//* reset password

//* POST request to initiate password reset (reset password button) (POST /auth/reset_password)
router.route("/reset_password").post(verifyLogin, async (req, res) => {
  const loggedIn = req.isLoggedIn;
  if (!loggedIn) {
    console.log("Auth Access Token Expired or logged out entirely. Cannot change password. Page should be refreshed. (/reset_password:POST)");
    return res.status(400).json({ message: "Auth Access Token Expired or logged out entirely. Cannot change password. Page should be refreshed." });
  }
  const email = req.userData.email;
  if (!email) {
    return res.status(400).json({ message: "Email not found in access token. Cannot change password." });
  }

  try {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      console.error("User currently logged in does not exist in the database anymore. (/reset_password:POST)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }

    // Generate a reset token and expiry
    const resetToken = crypto.randomBytes(32).toString("hex"); // 32 random hex characters
    const expiryTime = new Date(); // current date and time
    expiryTime.setMinutes(expiryTime.getMinutes() + 5); // 5 minutes from now



    // get user id
    const userId = user.id;

    // Update user with token and expiry
    User.prototype.modifyUser(userId, { reset_password_code: resetToken, reset_link_expires: expiryTime });

    // Generate reset link (this should be sent via email)
    const frontendUrl = req.headers.origin;
    if (!frontendUrl) {
      return res.status(400).json({ message: "Frontend URL not found in request headers. Cannot change password." });
    }

    const resetLink = `${frontendUrl}/auth/reset_password?token=${encodeURIComponent(resetToken)}`;

    console.log(`Reset Link: ${resetLink}`); 

    // Prepare email data to send to the account email
    const emailData = {
      sender: process.env.EMAIL_USER,
      to: [email],
      subject: 'Reset Your Password',
      htmlContent: `
        <h2>Reset Your Password</h2>
        <p>
        Click the link below to reset your password.<br>
        It expires in five minutes.
        </p>

        <a href="${resetLink}"> Click Here </a>
        `,
    };

    // Send the email
    await send(emailData);

    res.status(200).json({ message: "Password reset initiated. Check your account's email for the link." });
  } catch (error) {
    console.error("Error initiating password reset: ", error);
    res.status(500).json({ message: "Error initiating password reset." });
  }
})
  //* main password reset functionality (GET /auth/reset_password) and (PUT /auth/reset_password) 
  // render the reset password page which is accessed by the reset link sent to the user's email
  .get(verifyResetPasswordToken, async (req, res) => {

    const resetTokenValid = req.resetTokenValid; // use for the ejs rendering

    try {

      //render the reset password page
      res.render("account/resetPassword", {
        title: "Reset Password",
        resetTokenValid
      });

    } catch (error) {
      console.error("Error: ", error);
      res.status(500).json({ message: "An error occurred with rendering the reset password page." });
    }
  })
  // put request to update the password of the account if the reset token is valid
  .put(verifyResetPasswordToken, async (req, res) => {

    try {
      const resetTokenValid = req.resetTokenValid; // used to check if the reset token is valid

      if (!resetTokenValid) {
        console.log("Invalid reset token. Cannot update password. (/reset_password:PUT)");
        return res.status(400).json({ message: "Invalid reset token. Cannot update password." });
      }

      //* this user object is the one we are changing the password for. It is used in this route only if the reset token is valid
      const user = req.user; // get the user model object from the verifyResetPasswordToken middleware

      const { currentPassword, newPassword, confirmPassword } = req.body; // get the current password, new password, and confirm password from the request body

      // check if the current password is correct

      //bcrypt.compare: first parameter is the password from the request body, second parameter is the encrypted password from the database

      const correctPassword = await bcrypt.compare(currentPassword, user.password);
      if (!correctPassword) {
        console.log("Current password is incorrect. Cannot update password. (/reset_password:PUT)");
        return res.status(400).json({ message: "Current password is incorrect. Cannot update password." });
      }

      // check if the new password and confirm password match
      if (newPassword != confirmPassword) {
        console.log("New password and confirm password do not match. Cannot update password. (/reset_password:PUT)");
        return res.status(400).json({ message: "New password and confirm password do not match. Cannot update password." });
      }

      //check if the new password is the same as the current password
      const samePassword = await bcrypt.compare(newPassword, user.password);
      if (samePassword) {
        console.log("New password is the same as the current password. Cannot update password. (/reset_password:PUT)");
        return res.status(400).json({ message: "New password is the same as the current password. Not updating password." });
      }


      // Update user's password and clear reset token
      User.prototype.modifyUser(user.id, { password: newPassword, reset_password_code: null, reset_link_expires: null });

      res.status(200).json({ message: "Password updated successfully." });
    } catch (error) {
      console.error("Error completing password reset: ", error);
      res.status(500).json({ message: "An error occurred." });
    }
  });

//route to display success page after password reset
router.route("/reset_password_success").get((req, res) => {
  // Send the static HTML file directly
  //"../../public/html/resetPasswordSuccess.html"
  res.sendFile(path.join(__dirname, "..", "..", "public", "html", "resetPasswordSuccess.html"));
  
});







module.exports = router;
