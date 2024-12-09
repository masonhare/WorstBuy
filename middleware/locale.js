// used to get user locale based on their IP address
const axios = require('axios');
// used to get user locale based on their IP address
const { Visitor } = require('../models/index.js');

const locale = async (req, res, next) => {

    try {

        //only get locale if it doesn't exist in session so we don't have to make an api call every time
        if (!req.session.locale) {
            const ipRes = await axios.get('https://api.ipify.org?format=json');
            const ip = ipRes.data.ip; // Get the user's IP address
            const ipApi = await axios.get(`https://ipapi.co/${ip}/json/`);
            const timezone = ipApi.data.timezone; // Get the user's timezone

            const locale = { ip, timezone };

            req.locale = locale;
            //store locale in session
            req.session.locale = locale;
            console.log("User locale: ", req.session.locale);
            //check if ip exists in db
            const visitor = await Visitor.findByPk(ip);

            if (!visitor) {
                //add visitor to db
                await Visitor.prototype.addVisitor(locale);
            }

        }

        return next();
    } catch (error) {
        console.error("Could not retrieve user locale from middleware! ", error);
        return next();
    }
}

module.exports = locale;