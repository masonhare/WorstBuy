// Description: This file is the entry point for the Worst Buy application.
const express = require("express");
require('colors'); // Adds color to console.log statements
const path = require("path");
const http = require("node:http");
const https = require("node:https");
const { randomBytes } = require("node:crypto");
const { execFile } = require("node:child_process");
const expressLayouts = require('express-ejs-layouts');
const helmet = require("helmet");
require("dotenv").config();
const local = process.argv.includes("--local");
if (local) {
  if (Number(process.versions.node.split(".")[0]) < 24) {
    console.error("Starting WorstBuy locally requires Node.js 24 or newer.");
    process.exit(1);
  }
  const dataDirectory = process.env.LOCALAPPDATA || require("node:os").homedir();
  process.env.SQLITE_PATH ||= path.join(dataDirectory, "WorstBuy", "worstbuy.sqlite");
  process.env.SESSION_SECRET = randomBytes(32).toString("hex");
  process.env.NODE_ENV = "development";
}
const { sessionMiddleware } = require('./config/session.js'); // Import the session configuration


// Express app initialization
const app = express();


// app setup
// Set up EJS as the view engine
app.set("views", path.join(__dirname, "views")); // Set the views directory
app.set("view engine", "ejs");
app.use(expressLayouts); // Use layouts
app.set('layout', 'baseScripts'); // Specify your layout file, e.g., `views/my-custom-layout.ejs`
// Use helmet with custom CSP
// Custom CSP settings to allow external API requests
const cspOptions = {
  directives: {
    ...(local && { upgradeInsecureRequests: null }),
    defaultSrc: ["'self'"], // Default policy for loading resources
    connectSrc: ["'self'", "https://api.ipify.org", "https://192.168.4.203", ], // Allow data (XHR) requests only to these hosts
    // Add other directives as needed
  },
};
app.use(helmet.contentSecurityPolicy(cspOptions));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(sessionMiddleware); // Use the session middleware with express




// utils
const { getAllPrivateIPs } = require("./utils/network.js");

//* dbconfig module
const { verifyDatabase } = require("./config/database.js");  // Import verifyDatabase for use here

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
 * Starts the WorstBuy application. Local mode uses a loopback-only listener.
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

    const server = local ? http.createServer(app) : https.createServer(require("./config/ssl.js"), app);

    server.on("error", (error) => {
      console.error("WorstBuy server failed:", error.message);
      process.exit(1);
    });
    server.listen(PORT, HOST, async () => {
      if (local) {
        const url = `http://${HOST}:${server.address().port}/`;
        try {
          const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
          await response.body?.cancel();
          if (!response.ok) throw new Error(`Homepage returned HTTP ${response.status}`);
          console.log(`WorstBuy ready at ${url}`);
          if (!process.argv.includes("--no-open") && process.platform === "win32") {
            execFile(process.env.ComSpec || "cmd.exe", ["/d", "/c", "start", "", url], (error) => {
              if (error) console.error(`Open ${url} in your browser.`);
            });
          }
        } catch (error) {
          console.error("WorstBuy did not pass its startup check:", error.message);
          process.exit(1);
        }
        return;
      }
      const addresses = HOST === "0.0.0.0"
        ? ["localhost", ...getAllPrivateIPs().map(ip => ip.address)]
        : [HOST];
      console.log("Worst Buy HTTPS Server");
      for (const address of addresses) console.log(`https://${address}:${PORT}`);
    });
  } catch (error) {
    console.error("Error during site launch:", error);
    process.exit(1);
  }
}

//** Driver code
const HOST = local ? "127.0.0.1" : (process.env.HOST || "0.0.0.0");  // Host (can be changed as needed)
const PORT = local ? 0 : (process.env.PORT || 443);  // Port (can be changed via environment variable or default to 443)

// Warn if the port is not specified
if (!local && !process.env.PORT) {
  console.warn("No PORT environment variable set, defaulting to 443.");
}

// Launch the site
launchSite(HOST, PORT);
