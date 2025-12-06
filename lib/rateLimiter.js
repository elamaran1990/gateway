const { RateLimiterMemory, RateLimiterRedis } = require("rate-limiter-flexible");
const Redis = require("ioredis");
const config = require("../config");

let rateLimiter;

if (config.rateLimit.useRedis) {
  const client = new Redis(config.rateLimit.redisUrl);
  rateLimiter = new RateLimiterRedis({
    storeClient: client,
    points: config.rateLimit.points,
    duration: config.rateLimit.duration
  });
} else {
  rateLimiter = new RateLimiterMemory({
    points: config.rateLimit.points,
    duration: config.rateLimit.duration
  });
}

module.exports = async function rateLimit(req, res, next) {
  const key = req.user?.sub || req.ip;     // user-based → JWT.sub

  try {
    await rateLimiter.consume(key);
    return next();
  } catch (err) {
    return res.status(429).json({ error: "Too many requests" });
  }
};
