const { Visitor } = require('../models');
const axios = require('axios');
module.exports = function (io) {

    io.on('connection', (socket) => {

        socket.on('save_conn', async (data) => {
            console.log("socket session id", socket.request.session.id);
            console.log("socket Session: ", socket.request.session);
            try {
                // Get the timezone from given ip
                const ip = data.ip;
                const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
                const timezone = timezoneRes.data.timezone; // e.g., 'America/New_York'
                // Save the timezone and ip in the session
                socket.request.session.locale = { timezone, ip }; //store the timezone and ip in the session
                //save to sync withh the session store
                socket.request.session.save();


                // if the visitor is new, add them to the database
                const visitor = await Visitor.findByPk(ip);
                // check if the visitor is new or returning
                if (!visitor) {
                    // Add new visitor to the database
                    console.log(`Welcome to Worst Buy! A new visitor with IP (${ip}) and Timezone (${timezone}) has connected.`.yellow.bold.bgRed);
                    await Visitor.prototype.addVisitor({ ip, timezone });
                }
                else { // if the visitor is returning, just log the connection
                    console.log(`Welcome back! Visitor with IP (${ip}) and Timezone (${timezone}) has reconnected.`.bold.bgRed);
                }

            } catch (error) {
                console.error("Error receiving timezone: ", error);
                throw new Error("Error receiving timezone: ", error);
            }

        });





    });

    socket.request.session.save((err) => {

        if (err) {
    
          console.error('Error saving session:', err);
    
        }
    
      });



};