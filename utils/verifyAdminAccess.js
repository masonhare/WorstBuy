// utility function to check if admin
// make sure that verifyLogin middleware is used on the calling route
async function verifyAdminAccess(req, res) {
    try {
        const loggedIn = req.isLoggedIn; // Middleware result
        if (!loggedIn) {
            console.log("You are logged out. About to redirect home page.");
            res.redirect("/"); // Redirect to home page
            return false;
        }

        const userData = req.userData; // Middleware user data

        // Find the user in the database by email from the middleware
        const you = await User.findOne({ where: { email: userData.email } });
        if (!you) {
            console.error("User currently logged in does not exist in the database anymore. (/view_users:GET)");
            res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
            return false;
        }
        if (!you.is_admin) {
            console.error("You are not an admin. Access denied.");
            res.status(403).json({ message: "You are not an admin. Access denied." });
            return false;
        }
        return you;
    } catch (error) {
        console.error("Error verifying access. Access denied:", error);
        res.status(500).json({ message: "Error verifying access. Access denied." });
        return false;
    }
}

module.exports = verifyAdminAccess;