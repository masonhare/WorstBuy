const redisClient = require('../config/redis.js');
const { update } = require('../controllers/cart.js');

const rateLimiter = async (req, res, next) => {
    const ip = req.connection.remoteAddress;

    const key = `rate-limit:${ip}`; // Use a specific key for rate limiting 

    // Increment the request count and get the TTL 
    const [[errIncr, requestCount], [errTtl, ttl]] = await redisClient.multi().incr(key).ttl(key).exec();

    if (errIncr || errTtl) {
        return res.status(500).json({ message: "Could not get rate limit data" });
    }
    let updatedTtl = ttl;
    // Set the TTL to 60 seconds
    if (ttl === -1) {
        await redisClient.expire(key, 60); // Set TTL to 60 seconds 
        updatedTtl = 60;
    }

    // Check the request count 
    if (requestCount > 10) {
        return res.status(429).json({ message: `Too many failed attempts, please try again later` });
    }
    next();
};

module.exports = rateLimiter;
