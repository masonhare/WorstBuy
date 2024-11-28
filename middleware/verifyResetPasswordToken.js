//middleware to verify if the reset password token is expired or not

//* import models
const { User } = require("../models");


const verifyResetPasswordToken = async (req, res, next) => {
    const { token } = req.query; //* Get the token from the url query string
    if(!token) {
        console.log("No reset token provided in url query string. Cannot update password. (verifyResetPasswordToken middleware)");
        req.resetTokenValid = false; // Set the resetTokenValid flag to false
        return next();
    }

    console.log("Query parameters:", req.query);  // Log the entire query object
    console.log("Token from query string:", token);  // Log the token value

    try {

        // find user in the database with the matching reset token
        const user = await User.findOne({ where: { reset_password_code: token } });
        console.log("User found with reset token:", user || "NO USER FOUND"); // Log the user object

        if (!user) {
            console.error("Invalid reset token from query string. (verifyResetPasswordToken middleware)");
            req.resetTokenValid = false; // Set the resetTokenValid flag to false
            return next();
        }
        if (!user.reset_link_expires) {
            console.error("No expiration date found for reset token. Cannot update password. (verifyResetPasswordToken middleware)");
            req.resetTokenValid = false; // Set the resetTokenValid flag to false
            return next();
        }

        //* check if user's reset link has expired
        console.log("Expiration date:", user.reset_link_expires);
        console.log("Current date:", new Date());

        if (user.reset_link_expires <= new Date()) {
            console.log("Reset token has expired. Cannot update password. (verifyResetPasswordToken middleware)");
            req.resetTokenValid = false; // Set the resetTokenValid flag to false
            return next();
        }
        
        req.resetTokenValid = true; // Set the resetTokenValid flag to true
        req.user = user; // Set the user object in the request

        console.log("Reset token is valid. User can update password. (verifyResetPasswordToken middleware)");

    } catch (error) {
        console.error("Error verifying reset token (verifyResetPasswordToken middleware):", error);
        req.resetTokenValid = false; // Set the resetTokenValid flag to false
    }
    next();
}

module.exports = verifyResetPasswordToken; // Export the middleware for use in the application