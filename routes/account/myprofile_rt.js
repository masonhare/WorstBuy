/**
 * @module myprofile_rt
 * @description Main router for the user's profile backend, including HTML rendering and access/refresh token management.
 * @requires express
 * @requires mysql2/promise
 * @requires cookie-parser
 * @requires dotenv
 * @requires sequelize
 * @requires bcrypt
 * @requires ../middleware/verifyCartAccessToken
 * @requires ../middleware/verifyLogin
 * @requires ../models
 * @exports router - The user profile router exported to server.js.
 */

const express = require("express");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const { Op, where } = require("sequelize"); // Sequelize operators

const bcrypt = require("bcrypt"); // Import bcrypt for password hashing

const verifyCartAccessToken = require("../../middleware/verifyCartAccessToken.js"); // Imported custom middleware
const verifyLogin = require("../../middleware/verifyLogin.js"); // Imported custom middleware

//* import models
const { User } = require("../../models/index.js");
const { parse } = require("ipaddr.js");
const e = require("express");

// initialize router
const router = express.Router();

// Middleware setup
router.use(cookieParser());

//* routes

/**
 * GET /myprofile
 * @function get
 * @description GET request; Full Route: (/myprofile). Renders the user's profile page, including user email, admin status, cart details, and login status.
 * @param {function} verifyLogin - Middleware to verify the user's login status.
 * @param {function} verifyCartAccessToken - Middleware to verify the cart access token.
 * @param {Request} req - Express Request object.
 * @param {Response} res - Express Response object.
 * @returns {void} Renders the user's profile page or redirects to the login page if access is invalid.
 */
router.route("/").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware  

  // Verify access token
  if (!loggedIn) {
    console.log("Auth Access token expired or logged out entirely. Page should be refreshed.");
    //redirect to home page
    return res.redirect("/");
  }


  //since the user is logged in, we can access the user data from req.user
  const userData = req.userData; // Get the 'req.userData' from verifyLogin middleware

  // Fetch the user's email from the database
  try {
    // Find the user in the database by email
    const user = await User.findOne({ where: { email: userData.email } });

    if (!user) {
      console.error("User currently logged in does not exist in the database anymore. (/myprofile:GET)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }
    //** fields needed to be calculated to render the partial header.ejs view
    const cartData = req.cartData; // Get the 'req.cart' from middleware
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

    res.render("account/myprofile", {
      title: "User Profile",
      email: user.email, // Pass the email from DB to the EJS template
      isAdmin: user.is_admin, // Pass the is_admin from DB  to the EJS template
      loggedIn: loggedIn, //  (header.ejs)
      totalItems, // (header.ejs)
      siteName: "Worst Buy", // (header.ejs)
    });

  } catch (error) {
    console.error("Error accessing db (/myprofile:GET):", error);
    return res.status(500).json({ message: "Error accessing db" });
  }
});

//get: myprofile/account_manager

router.route("/account_manager").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware

  // Verify access token
  if (!loggedIn) {
    console.log("Auth Access token expired or logged out entirely. Page should be refreshed.");
    return res.status(400).json({ message: "Auth Access token expired or logged out entirely. Page should be refreshed." });
  }


  //since the user is logged in, we can access the user data from req.user
  const userData = req.userData; // Get the 'req.userData' from verifyLogin middleware

  // Fetch the user's email from the database
  try {
    // Find the user in the database by email
    const user = await User.findOne({ where: { email: userData.email } });

    if (!user) {
      console.error("User currently logged in does not exist in the database anymore. (/myprofile/account_manager:GET)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }

    //** fields needed to be calculated to render the partial header.ejs view
    const cartData = req.cartData; // Get the 'req.cart' from middleware
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

    res.render("account/accountManager", {
      title: "Account Manager",
      email: user.email, // Pass the email from DB to the EJS template
      loggedIn: loggedIn, //  (header.ejs)
      totalItems, // (header.ejs)
      siteName: "Worst Buy", // (header.ejs)
    });

  } catch (error) {
    console.error("Error accessing db (/myprofile/account_manager:GET):", error);
    return res.status(500).json({ message: "Error accessing db" });
  }
});

//admin route to view all users in database and be able to edit/delete them
router.route("/admin/view_users").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const loggedIn = req.isLoggedIn; // Middleware result
  if (!loggedIn) {
    console.log("Auth Access token expired or logged out entirely. Page should be refreshed.");
    //redirect to home page
    return res.redirect("/");
  }

  const userData = req.userData; // Middleware user data
  try {
    // Find the user in the database by email from the middleware
    const user = await User.findOne({ where: { email: userData.email } });
    if (!user) {
      console.error("User currently logged in does not exist in the database anymore. (/myprofile/view_users:GET)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }

    const cartData = req.cartData; // Cart data for header
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

    const search = req.query.userSearch || ""; // get Search query from URL
    let users;

    // Fetch no users if no search query
    if (!search) {
      users = [];
      console.log("No search query. Fetching no users.");
    }
    else {
      // Filter users based on the search query (case-insensitive match)
      users = await User.findAll({
        where: {
          email: { [Op.like]: `%${search}%` }, // Sequelize Op for partial match
        },
        attributes: ["id", "email", "is_admin"], // Select only these columns
      });
    }


    res.render("account/viewUsers", {
      title: "View Users",
      email: user.email, // your email
      isAdmin: user.is_admin,
      users, // array of users to display in the table
      search, // Pass the search query back to the template
      loggedIn, // (header.ejs)
      totalItems, // (header.ejs)
      siteName: "Worst Buy", // (header.ejs)

    });
  } catch (error) {
    console.error("Error accessing db (/myprofile/view_users:GET):", error);
    return res.status(500).json({ message: "Error accessing db" });
  }
});

router.route("/admin/addUser").post(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const { id, email, password, is_admin } = req.body;
  console.log("Received user details:", { id, email, password, is_admin });

  try {
    //* check if user with given id or email already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ id }, { email: email }] // Check for either id or email
      }
    });

    //*parseint id to be used correctly in the if statement
    let idInt = parseInt(id);

    if (!existingUser) {
      console.log("No user found with given id or email. No conflicts, so proceeding to add user.");
    }
    else {
      if (existingUser.id === idInt) {
        console.error("User with given already exists");
        return res.status(400).json({ message: "User with given id already exists" });
      }
      else if (existingUser.email === email) {
        console.error("User with given email already exists");
        return res.status(400).json({ message: "User with given email already exists" });
      }
      else {
        throw new Error("The existing user has neither the same id nor the same email. This should not happen.");

      }
    }

    await User.prototype.addUser({ id, email, password, is_admin });

    return res.status(200).json({ message: "User added successfully." });

  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ message: "Error adding user." });
  }
});


router.route("/admin/delete_user/:id").delete(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const { id } = req.params; // Get the user ID of user to edit from the URL
  try {
    await User.prototype.deleteUser(id);
    return res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Error deleting user." });
  }
});

//edit user route (used on edit_user.ejs)
router.route("/admin/edit_user/:id").get(verifyLogin, verifyCartAccessToken, async (req, res) => {
  const { id } = req.params; // Get the user ID of user to edit from the URL
  try {
    const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware
    if (!loggedIn) {
      console.log("Auth Access token expired or logged out entirely. Page should be refreshed.");
      //redirect to home page
      return res.redirect("/");
    }

    //determine if the logged in user is an admin
    const userData = req.userData; // Get the 'req.userData' from middleware

    const you = await User.findOne({ where: { email: userData.email } });

    if (!you) {
      console.error("User currently logged in does not exist in the database anymore. (/myprofile/edit_user:GET)");
      return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
    }

    const isAdmin = you.is_admin;

    // calculations needed for header.ejs
    const cartData = req.cartData; // Cart data for header
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

    //user we want to edit
    const user = await User.findByPk(id);

    res.render("account/editUser", {
      title: "Edit User",
      user,
      isAdmin,
      email: you.email, // (header.ejs)
      loggedIn: req.isLoggedIn, // (header.ejs)
      totalItems, // (header.ejs)
      siteName: "Worst Buy", // (header.ejs)
    });
  } catch (error) {
    console.error("Error fetching user for edit:", error);
    res.status(500).json({ message: "Error fetching user." });
  }
})
  .post(verifyLogin, verifyCartAccessToken, async (req, res) => {
    const { id } = req.params; // Get the user ID of user to edit from the URL
    console.log("Editing user with id:", id);
    const { newId, email, password, is_admin } = req.body;
    console.log("New user details:", { newId, email, password, is_admin });
    try {


      // check if id to update to already is used by another user other than the one we are editing
      const existingUserWithNewID = await User.findOne({ where: { id: newId } });

      // if there is a existingUserWithNewID and it is not the same as the one we are editing
      if (existingUserWithNewID && existingUserWithNewID.id != id) {
        console.error("User with new id already exists. Not updating user.");
        return res.status(400).json({ message: "User with new id already exists. Not updating user." });
      }

      //check if email to update to already is used by another user other than the one we are editing
      const existingUserWithNewEmail = await User.findOne({ where: { email } });

      // if there is a existingUserWithNewEmail and it is not the same as the one we are editing
      if (existingUserWithNewEmail && existingUserWithNewEmail.id != id) {
        console.error("User with new email already exists. Not updating user.");
        return res.status(400).json({ message: "User with new email already exists. Not updating user." });
      }

      await User.prototype.modifyUser(id, { id: newId, email, password, is_admin });
      // return  success message. in frontend, redirect back to myprofile/admin/view_users
      return res.status(200).json({ message: "User updated successfully." });

    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Error updating user." });
    }
  });

module.exports = router; // Export the router object
