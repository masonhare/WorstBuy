// main controller
require('colors'); // Adds color to console.log statements
const axios = require("axios");

const { Product, User } = require("../models/index.js");


// for GET / route
exports.homePage = async (req, res) => {
    const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware
    const cartData = req.cartData; // Get the 'req.cart' from middleware
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart



    const products = await Product.findAll();

    //* get on sale products by filtering if the sale price is less than the original price
    const onSaleProducts = products.filter((product) => product.sale_price < product.price);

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

// for GET /site route
exports.redirectHome = (req, res) => {
    res.redirect("/");
}

// for GET /site/searchpage route
exports.searchPage = async (req, res) => {
    const loggedIn = req.isLoggedIn;
    const cartData = req.cartData || [];
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0); // Calculate total items in cart

    // Get the search term from the query string
    const searchTerm = req.query.shopSearch || "";
    //put new search term in the search bar

    try {
        // Fetch products from database
        //orm code
        const products = await Product.findAll();

        // Filter products based on the search term
        const filteredProducts = products.filter((product) =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase())
        );

        let you;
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
        res.render("shopping/shop", {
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

// for GET /site/profile route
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

// for GET /session_status route
exports.sessionStatus = (req, res) => {
    if (!req.session.user) {
        return res.status(201).json({ message: "No active session." });
    }

    const sessionExpiration = calculateTimeRemaining(req.session.cookie.maxAge / 1000);
    res.status(200).json({
        message: `Session expires in: ${sessionExpiration.days} days, ${sessionExpiration.hours} hours, ${sessionExpiration.minutes} minutes, ${sessionExpiration.seconds} seconds.`,
    });
}

// for POST /locale route
exports.locale = async (req, res) => {
    try {
  
      const { ip } = req.body;
  
      const loggedIn = req.isLoggedIn;
  
      //get the timezone from given ip
      // Get the user's timezone using ip-api based on their IP address
      const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
      const userTimezone = timezoneRes.data.timezone; // e.g., 'America/New_York'
  
  
      //push visitor object
      //push({ip, timezone: userTimezone, loggedIn});
  
        let userData;
        req.session.hasVisited = true;
      
        if (loggedIn) {
          userData = req.userData;
          console.log(`A Worst Buy user has connected: Name (${userData.name}) Email (${userData.email})
  IP: (${ip}) Timezone: (${userTimezone})`.bold.bgRed);
        } else {
          console.log(`A Worst Buy guest has connected: IP (${ip}) Timezone: (${userTimezone})`.bold.bgRed);
        }
  
  
      //* store the timezone in the session
      req.session.locale = { timezone: userTimezone, ip };
  
  
      return res.status(200).json({ message: "Timezone received successfully by backend." });
    } catch (error) {
      console.error("Error receiving timezone: ", error);
      return res.status(500).json({ message: "Error receiving http request data in backend." });
    }
  }

  // Helper function to calculate time remaining
function calculateTimeRemaining(seconds) {
    const days = Math.floor(seconds / (60 * 60 * 24));
    const hours = Math.floor((seconds % (60 * 60 * 24)) / (60 * 60));
    const minutes = Math.floor((seconds % (60 * 60)) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return { days, hours, minutes, seconds: remainingSeconds };
}
