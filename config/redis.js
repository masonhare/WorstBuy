const Redis = require('ioredis');
//include colors
require('colors');

// Initialize Redis client
const redisClient = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');

redisClient.on('error', (err) => {
  console.error('Redis connection error:', err);
  console.log(`Did you run the redis server yet? (Check README.MD)`.bgBlue);
  console.log('Aborting site launch...'.bgRed);
  redisClient.quit(); 
  process.exit(1);
});

redisClient.on('connect', () => {
  console.log('Connected to Redis successfully.');
});

module.exports = redisClient;
