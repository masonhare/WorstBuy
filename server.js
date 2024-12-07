// Description: This file is the entry point for the Worst Buy application.
const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const https = require("https");
const expressLayouts = require('express-ejs-layouts');
const helmet = require("helmet");
require("dotenv").config();
const session = require('./config/session.js'); // Import the session configuration
const socketIo = require('socket.io');
const conn = require('./sockets/conn.js'); // Import the socket handler for managing site visitor connections
const sharedSession = require('express-socket.io-session'); 


// Express app initialization
const app = express();


// app setup
// Set up EJS as the view engine
app.set("views", path.join(__dirname, "views")); // Set the views directory
app.set("view engine", "ejs");
app.use(expressLayouts); // Use layouts
app.set('layout', 'partials/baseScripts'); // Specify your layout file, e.g., `views/my-custom-layout.ejs`
// Use helmet with custom CSP
// Custom CSP settings to allow external API requests
const cspOptions = {
  directives: {
    defaultSrc: ["'self'"], // Default policy for loading resources
    connectSrc: ["'self'", "https://api.ipify.org", "https://192.168.4.165", "wss://192.168.4.165"], // Allow data (XHR) requests only to these hosts
    // Add other directives as needed
  },
};
app.use(helmet.contentSecurityPolicy(cspOptions));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session);


// utils
const { getPublicIP, getAllPrivateIPs } = require("./utils/network.js");

//* dbconfig module
const { verifyDatabase } = require("./config/database.js");  // Import verifyDatabase for use here

// get fn for SSL object from the sslConfig module
const getSSL = require("./config/ssl.js");

// use the cron job to update the delivery dates
require("./scripts/cron-jobs/updateDeliveryDates.js");


// Routers
const contentRouter = require("./routes/index.js");
const adminRouter = require("./routes/admin.js");
const authRouter = require("./routes/auth.js");
const cartRouter = require("./routes/cart.js");
const checkoutRouter = require("./routes/checkout.js");


// Use routers in the app
app.use("/", contentRouter);
app.use("/admin", adminRouter);
app.use("/auth", authRouter);
app.use("/cart", cartRouter);
app.use("/checkout", checkoutRouter);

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

    // Create a socket.io instance
    const io = socketIo(httpsServer, {
      cors: {
        origin: '*', // Allow connections from any origin
        methods: ['GET', 'POST'],
      }
    });

    // Ensure the session is correctly integrated with socket.io
    io.use((socket, next) => {
      session(socket.request, socket.request.res || {}, next); // Use session middleware for socket
    });


    // pass socket.io instance to the conn.js socket handler
    conn(io);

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
