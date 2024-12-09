// middleware to check if admin
//* ensure this middleware is used after verifyLogin, beecause it needs req.isLoggedIn and req.userData
const { User } = require("../models/index.js");

async function verifyAdminAccess(req, res, next) {
    req.isAdmin = false; // Set isAdmin to false by default
    try {

        const userData = req.session.user;

        if (!userData) {
            console.log("User data not found in session. Not logged in. (verifyAdminAccess middleware)");
            return next();
        }

        // Find the user in the database by email from the middleware
        const you = await User.findOne({ where: { email: userData.email } });
        if (!you) {
            console.error("User currently logged in does not exist in the database anymore.(verifyAdminAccess middleware)");
            return next();

        }
        if (!you.is_admin) {
            console.error("You are not an admin. Access denied. (verifyAdminAccess middleware)");
            return next();
        }
        req.isAdmin = true;  // Attach the user data to the request object
        req.userData = req.session.user; // since we are an admin, we can attach the user data to the request object
        return next();
    } catch (error) {
        console.error("Error verifying access. Access denied (verifyAdminAccess middleware):", error);
        return next();
    }
}

module.exports = verifyAdminAccess;