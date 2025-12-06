const express = require("express");
const bodyParser = require("body-parser");

const registry = require("./lib/serviceRegistry");
const auth = require("./lib/auth");
const rateLimit = require("./lib/rateLimiter");
const proxyHandler = require("./lib/proxy");
const startHealthChecks = require("./lib/healthChecker");
const registerWithGateway = require("./registerWithGateway");

const app = express();
app.use(bodyParser.json());

// =======================
// Service Registration
// =======================
app.post("/register", (req, res) => {
  const { serviceName, baseURL, healthCheckURL } = req.body;
  if (!serviceName || !baseURL) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  registry.register(serviceName, baseURL, healthCheckURL || `${baseURL}/health`);
  res.json({ status: "registered" });
});

// =======================
// Health-check info
// =======================
app.get("/services", (req, res) => {
  res.json(registry.list());
});

// =======================
// API Routing Pipeline
// =======================
app.use("/api/:service/{*splat}", auth, rateLimit, proxyHandler);

// =======================
startHealthChecks();

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Gateway running on ${PORT}`);
const baseURL = `http://localhost:${PORT}`;
registerWithGateway({
    serviceName: "users",
    baseURL,
    gatewayURL: "http://localhost:3000",
    healthCheckURL: `${baseURL}/health` // optional
  });
});
