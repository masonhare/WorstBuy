// authController
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const path = require("path");
//* import user model
const { User } = require("../models/index.js");
//* import sendEmail (for password reset)
const { send } = require("../utils/mailer.js");

// for the GET /auth/ route
exports.authPage = async (req, res) => {
    try {
        if (req.isLoggedIn) {
            console.log("Already logged in! Redirecting to profile.");
            return res.redirect("/myprofile");
        }

        const cartData = req.cartData || [];
        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

        res.render("account/loginRegister", {
            title: "Login/Register",
            siteName: "Worst Buy",
            loggedIn: req.isLoggedIn, // (header.ejs)
            totalItems, // (header.ejs)
        });
    } catch (error) {
        console.error("Error: ", error);
        res.status(500).json({ message: "An error occurred." });
    }
};

// for the POST /auth/login_request route
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body; // Get email and password from request body

        // Find user by email using ORM
        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.log("Account not registered");
            return res.status(201).json({ message: "Account not registered" });
        }

        const correctPassword = await bcrypt.compare(password, user.password);
        if (!correctPassword) {
            console.log("Wrong password");
            return res.status(202).json({ message: "Wrong password" });
        }

        // Store user in session
        req.session.user = { id: user.id, email: user.email, name: user.name };

        console.log("Login successful!");
        res.status(200).json({ message: "Login successful!" });
    } catch (error) {
        console.error("Database error: ", error);
        res.status(500).json({ message: error.message });
    }
};

// for the POST /auth/register_request route
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // check if user object email already exists in the database
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            console.log("Email already registered");
            return res.status(201).json({ message: "Email already registered" });
        }

        // Create a user object with the provided data
        const userDetails = {
            name,
            email,
            password, // Will be hashed in the User model before saving
            is_admin: false,
        };

        // Use the addUser method from the User model to add the user
        await User.prototype.addUser(userDetails);

        console.log("Registration successful!");
        res.status(200).json({ message: "Registration successful!" });
    } catch (error) {
        console.error("Database error: ", error);
        res.status(500).json({ message: "Database error" });
    }
};

// for the POST /auth/logout route
exports.logout = (req, res) => {
    try {
        if (!req.session.user) {
            console.log("Already logged out");
            return res.status(200).json({ message: "Already logged out" });
        }
        req.session.user = null;
        console.log("Logged out successfully");
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Error logging out: ", error);
        res.status(500).json({ message: "Error logging out" });
    }
};

// for the DELETE /auth/delete_account route
exports.deleteAccount = async (req, res) => {
    try {
        const loggedIn = req.isLoggedIn;
        if (!loggedIn) {
            console.log(
                "You are no longer logged in! Cannot delete account. Page should be refreshed. (/delete_account:DELETE)"
            );
            return res.status(400).json({
                message:
                    "You are no longer logged in! Cannot delete account. Page should be refreshed.",
            });
        }

        // get the user id from database using email from verifyLogin middleware
        const user = await User.findOne({ where: { email: req.userData.email } });
        if (!user) {
            console.error(
                "User currently logged in does not exist in the database anymore. (/delete_account:DELETE)"
            );
            return res.status(403).json({
                message:
                    "User currently logged in does not exist in the database anymore.",
            });
        }
        // Delete the user
        User.prototype.deleteUser(user.id);
        console.log("Account deleted successfully. (/delete_account:DELETE)");
        return res.status(200).json({ message: "Account deleted successfully." });
    } catch (error) {
        console.error("Error deleting account (/delete_account:DELETE):", error);
        return res.status(400).json({ message: "Error deleting account" });
    }
};

// for the POST /auth/reset_password route (initiate password reset)
exports.postResetPassword = async (req, res) => {
    const loggedIn = req.isLoggedIn;
    if (!loggedIn) {
        console.log(
            "No longer logged in. Cannot change password. Page should be refreshed. (/reset_password:POST)"
        );
        return res.status(400).json({
            message:
                "No longer logged in. Cannot change password. Page should be refreshed.",
        });
    }

    try {
        // Find user by email
        const email = req.userData.email;
        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.error(
                "User currently logged in does not exist in the database anymore. (/reset_password:POST)"
            );
            return res.status(403).json({
                message:
                    "User currently logged in does not exist in the database anymore.",
            });
        }

        // Generate a reset token and expiry
        const resetToken = crypto.randomBytes(32).toString("hex"); // 32 random hex characters
        const expiryTime = new Date(); // current date and time
        expiryTime.setMinutes(expiryTime.getMinutes() + 5); // 5 minutes from now

        // get user id
        const userId = user.id;

        // Update user with token and expiry
        User.prototype.modifyUser(userId, {
            reset_password_code: resetToken,
            reset_link_expires: expiryTime,
        });

        // Generate reset link (this should be sent via email)
        const frontendUrl = req.headers.origin;
        if (!frontendUrl) {
            return res.status(400).json({
                message:
                    "Frontend URL not found in request headers. Cannot change password.",
            });
        }

        const resetLink = `${frontendUrl}/auth/reset_password?token=${encodeURIComponent(
            resetToken
        )}`;

        console.log(`Reset Link: ${resetLink}`);

        // Prepare email data to send to the account email
        const emailData = {
            sender: process.env.EMAIL_USER,
            to: [email],
            subject: "Reset Your Password",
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

        console.log(
            "Password reset initiated. Check your account's email for the link. (/reset_password:POST)"
        );
        res.status(200).json({
            message:
                "Password reset initiated. Check your account's email for the link.",
        });
    } catch (error) {
        console.error("Error initiating password reset: ", error);
        res.status(500).json({ message: "Error initiating password reset." });
    }
};

// for the GET /auth/reset_password route (render reset password page)
exports.resetPasswordPage = async (req, res) => {
    const resetTokenValid = req.resetTokenValid; // use for the ejs rendering

    try {
        //render the reset password page
        res.render("account/resetPassword", {
            title: "Reset Password",
            resetTokenValid,
        });
    } catch (error) {
        console.error("Error: ", error);
        res.status(500).json({
            message: "An error occurred with rendering the reset password page.",
        });
    }
};

// for the PUT /auth/reset_password route to update the password of the account if the reset token is valid
exports.putResetPassword = async (req, res) => {
    try {
        const resetTokenValid = req.resetTokenValid; // used to check if the reset token is valid

        if (!resetTokenValid) {
            console.log(
                "Invalid reset token. Cannot update password. (/reset_password:PUT)"
            );
            return res
                .status(400)
                .json({ message: "Invalid reset token. Cannot update password." });
        }

        //* this user object is the one we are changing the password for. It is used in this route only if the reset token is valid
        const user = req.user; // get the user model object from the verifyResetPasswordToken middleware

        const { currentPassword, newPassword, confirmPassword } = req.body; // get the current password, new password, and confirm password from the request body

        // check if the current password is correct

        //bcrypt.compare: first parameter is the password from the request body, second parameter is the encrypted password from the database

        const correctPassword = await bcrypt.compare(
            currentPassword,
            user.password
        );
        if (!correctPassword) {
            console.log(
                "Current password is incorrect. Cannot update password. (/reset_password:PUT)"
            );
            return res.status(400).json({
                message: "Current password is incorrect. Cannot update password.",
            });
        }

        // check if the new password and confirm password match
        if (newPassword != confirmPassword) {
            console.log(
                "New password and confirm password do not match. Cannot update password. (/reset_password:PUT)"
            );
            return res.status(400).json({
                message:
                    "New password and confirm password do not match. Cannot update password.",
            });
        }

        //check if the new password is the same as the current password
        const samePassword = await bcrypt.compare(newPassword, user.password);
        if (samePassword) {
            console.log(
                "New password is the same as the current password. Cannot update password. (/reset_password:PUT)"
            );
            return res.status(400).json({
                message:
                    "New password is the same as the current password. Not updating password.",
            });
        }

        // Update user's password and clear reset token and expiry
        User.prototype.modifyUser(user.id, {
            password: newPassword,
            reset_password_code: null,
            reset_link_expires: null,
        });

        console.log("Password updated successfully. (/reset_password:PUT)");
        res.status(200).json({ message: "Password updated successfully." });
    } catch (error) {
        console.error("Error completing password reset: ", error);
        res.status(500).json({ message: "An error occurred." });
    }
};

// for route /auth/reset_password_success to display success page after password reset
exports.resetPasswordSuccessPage = (req, res) => {
    // Send the static HTML file directly
    "../public/html/resetPasswordSuccess.html"
    res.sendFile(
        path.join(
            __dirname,
            "..",
            "public",
            "html",
            "resetPasswordSuccess.html"
        )
    );
};
