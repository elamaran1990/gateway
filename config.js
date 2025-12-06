module.exports = {
  jwt: {
    secret: "SUPER_SECRET_KEY",  // or JWKS config
    enabled: true
  },
  rateLimit: {
    points: 50,
    duration: 10,         // 50 requests / 10 sec
    useRedis: false,      // true => use Redis
    redisUrl: "redis://localhost:6379"
  },
  health: {
    intervalMs: 5000,
    failureThreshold: 3
  }
};
