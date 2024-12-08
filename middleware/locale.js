// used to get user locale based on their IP address
const axios = require('axios');
// used to get user locale based on their IP address
const { Visitor } = require('../models/index.js');

const locale = async (req, res, next) => {

    try {

        const ipRes = await axios.get('https://api.ipify.org?format=json');
        const ip = ipRes.data.ip; // Get the user's IP address

        const timezoneRes = await axios.get(`https://ipinfo.io/${ip}/json`);
        const timezone = timezoneRes.data.timezone; // e.g., 'America/New_York'

        const locale = { ip, timezone };

        req.locale = locale;
        //store locale in session
        req.session.locale = locale;

        //check if ip exists in db
        const visitor = await Visitor.findByPk(ip);

        if (!visitor) {
            //add visitor to db
            console.log("A new Worst Buy visitor has connected with data: ", locale);
            await Visitor.prototype.addVisitor(locale);
        } else {
            //update visitor timezone in db
            console.log("Existing Worst Buy visitor has connected with data: ", locale);
        }

        console.log("Locale middleware has updated req.session.locale: ", req.session.locale);

        return next();
    } catch (error) {
        console.error("Could not retrieve user locale from middleware! ", error);
        return next();
    }
}

module.exports = locale;