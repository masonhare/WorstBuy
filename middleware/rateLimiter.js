//middleware to limit the number of requests from a single IP address using redis as a cache
const redisClient = require('../config/redis.js');

const rateLimiter = async (req, res, next) => {
    const ip = req.connection.remoteAddress;
    // Get the IP address of the client 
    const key = `rate-limit:${ip}`; // Use a specific key for rate limiting 

    // Increment the request count and get the TTL 
    const [[errIncr, requestCount], [errTtl, ttl]] = await redisClient.multi().incr(key).ttl(key).exec();

    if (errIncr || errTtl) {
        return res.status(500).json({ message: "Could not get rate limit data" });
    }
    // If it's the first request, set the expiration 
    if (requestCount === 1) {
        await redisClient.expire(key, 60); // Set TTL to 60 seconds 
    }

    console.log("Rate limiter request count: " + requestCount);
    console.log("Rate limiter TTL: " + ttl);
    // Check the request count 
    if (requestCount > 10) {
        return res.status(429).json({ message: "Too many requests from this IP, please try again later" });
    }
    next();

};

module.exports = rateLimiter;