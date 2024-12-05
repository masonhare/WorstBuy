const { Visitor } = require('../models');
const axios = require('axios');
module.exports = function (io) {

    try {
        io.on('connection', (socket) => {


            socket.on('new_connection', async (data) => {
                try {

                    const ip = data.ip;


                    // Get the timezone from given ip
                    const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
                    const timezone = timezoneRes.data.timezone; // e.g., 'America/New_York'

                    // Save the timezone and ip in the session
                    socket.request.session.locale = { timezone, ip };
                    saveSession(socket);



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



                } catch (error) {
                    console.error("Error receiving timezone: ", error);
                    throw new Error("Error receiving timezone: ", error);
                }

            });

            // Handle disconnect
            socket.on('verify_connection', async () => {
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
                        console.error(`Visitor with IP (${ip}) who disconnected not found in the database.`);
                    }
                    // socket.disconnect sends a disconnect packet to the server, which closes the connection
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


            // get session status
            socket.on('session_status', () => {
                if (!socket.request.session) {
                    console.error("No active session.");
                    return;
                }


                // Get the session's expiry time (this should be saved on session creation)
                const sessionExpiryTime = socket.request.session.cookie.expires;

                if (!sessionExpiryTime) {
                    console.error("Session expiry time is not set.");
                    return;
                }

                // Get the current time
                const currentTime = new Date();

                // Calculate time remaining (difference between current time and session expiry time)
                const timeLeftSeconds = (sessionExpiryTime - currentTime) / 1000;

                // If time left is negative, session has expired
                if (timeLeftSeconds < 0) {
                    return;
                }

                // Calculate time remaining in days, hours, minutes, and seconds
                const sessionExpiration = calculateTimeRemaining(timeLeftSeconds);



                const message = `Session expires in: ${sessionExpiration.days} days, ${sessionExpiration.hours} hours, ${sessionExpiration.minutes} minutes, ${sessionExpiration.seconds} seconds.`;

                socket.emit('session_status_res', { message });
            });


        });
    } catch (error) {
        console.error("Error in socketIO.js: ", error);
    }


    function saveSession(socket) {
        socket.request.session.save(err => {
            if (err) console.error("Error saving session:", err);
        });
    };

    // Helper function to calculate time remaining
    function calculateTimeRemaining(seconds) {
        const days = Math.floor(seconds / (60 * 60 * 24));
        const hours = Math.floor((seconds % (60 * 60 * 24)) / (60 * 60));
        const minutes = Math.floor((seconds % (60 * 60)) / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return { days, hours, minutes, seconds: remainingSeconds };
    }




};
