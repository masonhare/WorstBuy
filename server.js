/**
 * @file server.js
 * @description
 * Purpose: Entry point for the Worst Buy application. Configures Express.js server with middleware,
 * routers, and HTTPS support. Launches the server after verifying the database connection.
 * Created by: Mason Hare
 * Last Modified: 11/15/24
 * @requires express
 * @requires path
 * @requires https
 * @requires helmet
 * @requires dotenv
 * @requires ./utils/networkUtils.js
 * @requires ./config/dbconfig.js
 * @requires ./config/sslConfig.js
 * @requires ./scripts/cron-jobs/updateEstDeliveryDates.js
 * @requires ./routes/root_rt      - (/)
 * @requires ./routes/account/auth_rt      - (/auth/*)
 * @requires ./routes/account/myprofile_rt - (/myprofile/*)
 * @requires ./routes/shopping/shop_rt      - (/shop/*)
 * @requires ./routes/shopping/cart_rt      - (/cart/*)
 * @requires ./routes/shopping/checkout_rt  - (/checkout/*)
 */

// Core modules
const express = require("express");
const path = require("path");
const https = require("https");

// Third-party modules
const helmet = require("helmet");
const cors = require('cors');
require("dotenv").config();

// Express app initialization
const app = express();

// Middleware setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

// Set up EJS as the view engine
app.set("views", path.join(__dirname, "views")); // Set the views directory
app.set("view engine", "ejs");

// Custom utilities
const { getPublicIP, getAllPrivateIPs } = require("./utils/networkUtils.js");

//* dbconfig module
const { verifyDatabase } = require("./config/dbconfig.js");  // Import verifyDatabase for use here

// get fn for SSL object from the sslConfig module
const getSSL = require("./config/sslConfig.js");

// use the cron job to update the delivery dates
require("./scripts/cron-jobs/updateEstDeliveryDates.js");


// Allow CORS from specific domains (e.g., your frontend)
// CORS middleware to dynamically allow the frontend domain
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigin = origin || '*'; // default to wildcard if no origin header (for non-browser clients like Postman)
    if (allowedOrigin) {
      console.log("Incoming request from origin:", allowedOrigin);
      callback(null, allowedOrigin); // Allow the dynamic origin
    } else {
      callback(null, false); // Reject request if no origin header is present
    }
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
};
// Enable CORS middleware for your API routes
app.use(cors(corsOptions));


// Custom CSP settings to allow external API requests
const cspOptions = {
  directives: {
    connectSrc: ["'self'", "https://api.ipify.org"],
  },
};

// Use helmet with custom CSP
app.use(helmet.contentSecurityPolicy(cspOptions));


const session = require('./config/sessionConfig.js'); // Import the session configuration

// Session middleware setup
app.use(session);



// Routers
const rootRouter = require("./routes/root_rt");
const authRouter = require("./routes/account/auth_rt");
const myprofileRouter = require("./routes/account/myprofile_rt");
const shopRouter = require("./routes/shopping/shop_rt");
const cartRouter = require("./routes/shopping/cart_rt");
const checkoutRouter = require("./routes/shopping/checkout_rt");

// Use routers in the app
app.use("/", rootRouter);
app.use("/auth", authRouter);
app.use("/shop", shopRouter);
app.use("/cart", cartRouter);
app.use("/checkout", checkoutRouter);
app.use("/myprofile", myprofileRouter);

/**
 * Starts the HTTPS server for the Worst Buy application.
 * @async
 * @function launchSite
 * @param {string} HOST - The host to listen on.
 * @param {number} PORT - The port to listen on.
 * @returns {Promise<void>} Resolves when the server starts successfully.
 * @throws {Error} Throws an error if the server or database connection fails.
 */
async function launchSite(HOST, PORT) {
  try {
    // Verify the database exists and connection is achieved by sequelize before starting the server
    await verifyDatabase();

    // Create an HTTPS server with provided SSL and express app
    const httpsServer = https.createServer(getSSL, app); // getSSL is a function used for callback not the ssl object it returns

    // Retrieve public and private IPs
    const publicIP = await getPublicIP();
    const privateIPs = await getAllPrivateIPs();

    // Format the IP addresses for display
    const localIPsDisplay = privateIPs
      .map(ip =>
        `https://${ip.address}:${PORT}     (IP Interface: ${ip.interface}, Subnet: ${ip.subnet})`
      )
      .join("\n");

    // Start the server
    httpsServer.listen(PORT, HOST, () => {
      console.log(`
-----------------------------------------------------------------------------------------------------------------
Worst Buy HTTPS Server
Accepting connections from (listening to): ${HOST}
-----------------------------------------------------------------------------------------------------------------

Internal (localhost or loopback IP 127.0.0.1):
***
  Accessible only on this machine
***
https://localhost:${PORT}         

Local/Intranet (Private IPs):
***
  Accessible over different devices connected to the same network and subnet.
***
${localIPsDisplay} 

Public/Internet (Public IP):
***
  Accessible over devices on different networks. 
  (Make sure Network Firewall allows Port ${PORT} for inbound connections)
***
https://${publicIP}:${PORT}   
-----------------------------------------------------------------------------------------------------------------
\n`);
    });
  } catch (error) {
    console.error("Error during site launch:", error);
  }
}

//** Driver code
const HOST = "0.0.0.0";  // Host (can be changed as needed)
const PORT = process.env.PORT || 443;  // Port (can be changed via environment variable or default to 443)

// Warn if the port is not specified
if (!process.env.PORT) {
  console.warn("No PORT environment variable set, defaulting to 443.");
}

// Launch the site
launchSite(HOST, PORT);
