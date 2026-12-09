// main controller
require('colors'); // Adds color to console.log statements

const { Product, User } = require("../models/index.js");
const path = require("path");


const { Op } = require("sequelize");


//imported utils
const updateCart = require("../utils/updateCart.js");
const { paymentMethods, lineTotalCents, formatUsd, getCheckoutSummary } = require("../utils/checkoutPricing.js");


// for GET / route
exports.homePage = async (req, res) => {

    const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware
    const cartData = req.cartData; // Get the 'req.cart' from middleware
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart



    const products = await Product.findAll();

    //* get on sale products by filtering if the sale price is less than the original price
    const onSaleProducts = products.filter((product) =>
        product.sale_price != null && Number(product.sale_price) < Number(product.price)
    );

    //* get at most top 30 products that have have the highest bought_count
    // sort by bought_count in descending order
    products.sort((a, b) => b.bought_count - a.bought_count);
    // get the top 30 products (or less if < 30 products)
    const hotProducts = products.slice(0, 30);

    let you;
    if (loggedIn) {
        const email = req.userData.email;
        you = await User.findOne({ where: { email } });
    }

    res.render("home", {
        title: "Home",
        onSaleProducts,
        hotProducts,
        siteName: "Worst Buy", // (header.ejs)
        loggedIn, // (header.ejs)
        you, // (header.ejs)
        totalItems, // (header.ejs)
    });
}

// for GET /admin/view_users route
exports.viewUsersPage = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = req.isAdmin; // Get the 'req.isAdmin' from middleware
        if (!isAdmin) {
            return res.status(403).json({ message: "Access denied. You are not an admin" });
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
                attributes: ["id", "name", "email", "is_admin"], // Select only these columns
            });
        }

        const you = await User.findOne({ where: { email: req.userData.email } });

        res.render("account/viewUsers", {
            title: "View Users",
            users, // array of users to display in the table
            search, // Pass the search query back to the template
            you, // (header.ejs)
            loggedIn: true, // (header.ejs)
            totalItems, // (header.ejs)
            siteName: "Worst Buy", // (header.ejs)

        });
    } catch (error) {
        console.error("Error accessing db (/admin/view_users:GET):", error);
        return res.status(500).json({ message: "Error accessing db" });
    }
}

// for GET /admin/edit_user/:id route
exports.editUserPage = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = req.isAdmin; // Get the 'req.isAdmin' from middleware
        if (!isAdmin) {
            return res.status(403).json({ message: "Access denied. You are not an admin" });
        }

        const { id } = req.params; // Get the user ID of user to edit from the URL

        //determine if the logged in user is an admin
        const userData = req.userData; // Get the 'req.userData' from middleware

        const you = await User.findOne({ where: { email: userData.email } });

        if (!you) {
            console.error("User currently logged in does not exist in the database anymore. (/admin/edit_user:GET)");
            return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
        }

        // calculations needed for header.ejs
        const cartData = req.cartData; // Cart data for header
        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

        //user we want to edit
        const user = await User.findByPk(id);

        res.render("account/editUser", {
            title: "Edit User",
            user, // user to edit
            you, // (header.ejs)
            loggedIn: true, // (header.ejs)
            totalItems, // (header.ejs)
            siteName: "Worst Buy", // (header.ejs)
        });
    } catch (error) {
        console.error("Error fetching user for edit:", error);
        res.status(500).json({ message: "Error fetching user." });
    }
}

// for the GET /auth/ route
exports.authPage = async (req, res) => {
    try {
        if (req.isLoggedIn) {
            console.log("Already logged in! Redirecting to profile.");
            return res.redirect("/profile");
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
        ));
};

// for GET /cart route
exports.cartPage = async (req, res) => {
    try {
        let cartData = req.cartData;

        // update cart data with the latest fields from the database
        cartData = await updateCart(cartData);

        // update the session cart data with the updated cart data
        req.session.cart = cartData;

        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cartData.reduce((sum, item) => sum + item.quantity * parseFloat(item.price), 0);
        const loggedIn = req.isLoggedIn;

        let you;

        if (loggedIn) {
            const email = req.userData.email;
            you = await User.findOne({ where: { email } });
        }

        res.render("shopping/cart", {
            siteName: "Worst Buy",
            cartData,
            totalPrice,
            you, // (header.ejs)
            loggedIn, // (header.ejs)
            totalItems, // (header.ejs)
        });
    } catch (error) {
        console.error("Error getting cart data: ", error);
        res.status(400).json({ message: "Error getting cart data: " + error });
    }
}

// for GET /checkout route
exports.checkoutPage = async (req, res) => {
    try {

        let cartData = req.cartData;

        //make sure newest fields from database are in cart data
        cartData = await updateCart(cartData);

        req.session.cart = cartData;


        if (cartData.length === 0) {
            return res.redirect("/cart"); // Redirect if cart is empty
        }

        res.render("shopping/checkout", {
            cartData,
            paymentMethods,
            lineTotalCents,
            formatUsd,
            summary: getCheckoutSummary(cartData),
            siteName: "Worst Buy",
        });
    } catch (error) {
        console.error("Error rendering checkout page: ", error);
        return res.status(500).json({ message: "Error rendering checkout page." });
    }
}


// for GET /profile route
exports.profilePage = async (req, res) => {
    const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware  


    if (!loggedIn) {
        console.log("You are no longer logged in. Page should be refreshed.");
        //redirect to home page
        return res.redirect("/");
    }
    //since the user is logged in, we can access the user data from req.user
    const userData = req.userData; // Get the 'req.userData' from verifyLogin middleware

    // Fetch the user's email from the database
    try {
        // Find the user in the database by email
        const you = await User.findOne({ where: { email: userData.email } });

        if (!you) {
            console.error("User currently logged in does not exist in the database anymore. (/profile:GET)");
            return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
        }
        //** fields needed to be calculated to render the partial header.ejs view
        const cartData = req.cartData; // Get the 'req.cart' from middleware
        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

        res.render("account/profile", {
            title: "User Profile",
            you, // (header.ejs)
            loggedIn: true, //  (header.ejs)
            totalItems, // (header.ejs)
            siteName: "Worst Buy", // (header.ejs)
        });

    } catch (error) {
        console.error("Error accessing db (/profile:GET):", error);
        return res.status(500).json({ message: "Error accessing db" });
    }
}


// for GET /search_page route
exports.searchPage = async (req, res) => {
    const loggedIn = req.isLoggedIn;
    const cartData = req.cartData || [];
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

    // Get the search term from the query string
    const searchTerm = typeof req.query.shopSearch === "string" ? req.query.shopSearch.trim() : "";
    let you;

    try {
        // Fetch products from database
        //orm code
        const products = await Product.findAll();

        // Filter products based on the search term
        const query = searchTerm.toLowerCase();
        const filteredProducts = products.filter((product) =>
            product.name.toLowerCase().includes(query) ||
            (product.description || "").toLowerCase().includes(query)
        );
        if (loggedIn) {
            // Get user data from the request object (added by verifyLogin middleware)
            const userData = req.userData;

            you = await User.findOne({ where: { email: userData.email } });

        }

        // Render shop page with relevant data
        res.render("shopping/searchPage", {
            title: "Shop",
            siteName: "Worst Buy",
            filteredProducts,
            searchTerm,
            error: null,
            you, // (header.ejs)
            loggedIn, // (header.ejs)
            totalItems, // (header.ejs)
        })
    } catch (error) {
        console.error("Error fetching products:", error);
        res.render("shopping/searchPage", {
            title: "Shop",
            siteName: "Worst Buy",
            filteredProducts: [],
            error: "Error fetching products from the database.",
            searchTerm,
            you, // (header.ejs)
            loggedIn, // (header.ejs)
            totalItems, // (header.ejs)
        });
    }
}

// for GET /session_expired route
exports.sessionExpiredPage = (req, res) => {
    // Send the static HTML file directly
    "../public/html/sessionExpired.html"
    res.sendFile(
        path.join(
            __dirname,
            "..",
            "public",
            "html",
            "sessionExpired.html"
        ));
        
};



