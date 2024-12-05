const { Visitor } = require('../models');
const axios = require('axios');
module.exports = function (io) {

    try {
        io.on('connection', (socket) => {

        
            socket.on('new_connection', async (data) => {
                try {

                    const ip = data.ip;


                    const loggedIn = socket.request.session.isLoggedIn;
                    // Get the timezone from given ip
                    const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
                    const timezone = timezoneRes.data.timezone; // e.g., 'America/New_York'

                    socket.request.session.locale = { timezone, ip };



                    // Find user with given ip in the database
                    const visitor = await Visitor.findByPk(ip);

                    if (!visitor) {
                        // Add new visitor to the database
                        console.log(`Welcome to Worst Buy! A new visitor has connected: IP (${ip}) Timezone: (${timezone})`.yellow.bold.bgRed);
                        await Visitor.prototype.addVisitor({ ip, timezone, connected: true });
                    } else if (visitor.connected === false) {
                        // Update the visitor's connection status to true
                        console.log(`Welcome back! Visitor with IP (${ip}) has reconnected. Timezone: (${timezone})`.bold.bgRed);

                        await Visitor.prototype.modifyVisitor(ip, { connected: true });
                    }


                    // Store the timezone in the session
                    socket.request.session.locale = { timezone, ip };

                } catch (error) {
                    console.error("Error receiving timezone: ", error);
                    throw new Error("Error receiving timezone: ", error);
                }

            });

            // Handle disconnect
            socket.on('close_connection', async (data) => {
                try {
                    if (!socket.request.session.locale) {
                        console.log("Session locale for a user is not set. Disconnecting unknown user.");
                        socket.disconnect(); // Disconnect unknown user without locale data

                        return;
                    }
                    const { ip } = socket.request.session.locale;

                    console.log(`Checking if Visitor (${ip}) session is expired`.magenta);
                    const { isExpired } = isSessionExpired(ip);
                    if (!isExpired) {
                        console.log(`Session for Visitor (${ip}) is still active.`.green.bold);
                        return;
                    }


                    const visitor = await Visitor.findByPk(ip);

                    if (visitor) {
                        // Update the visitor's connection status to false
                        console.log(`Visitor with IP (${ip}) has disconnected`.bold.bgBlue);
                        await Visitor.prototype.modifyVisitor(ip, { connected: false });
                    }
                    else {
                        console.log(`Visitor with IP (${ip}) has disconnected`.bold.bgBlue);
                    }
                    return socket.disconnect();
                    

                } catch (error) {
                    console.error("Error receiving info for disconnect process: ", error);
                    throw new Error("Error receiving info for disconnect process: ", error);
                }

                function isSessionExpired(ip) {

                    const currentTime = new Date();
                    const sessionMaxAge = socket.request.session.cookie.maxAge; // Get maxAge in milliseconds
                    const sessionExpiryTime = new Date(currentTime.getTime() + sessionMaxAge);


                    if (!sessionExpiryTime) {
                        console.log("Session expiration time not set.");
                        throw new Error("Session expiration time not set.");
                    }


                    if (currentTime > sessionExpiryTime) {
                        console.log("Session expired for IP:", ip);


                        return { ip, isExpired: true };
                    }
                    return { ip, isExpired: false };

                }
            });
        });
    } catch (error) {
        console.error("Error in socketIO.js: ", error);
    }





};
