// registerWithGateway.js
const axios = require("axios");

module.exports = function registerWithGateway({
  serviceName,
  baseURL,
  gatewayURL,
  healthCheckURL,
  retryIntervalMs = 5000
}) {
  if (!serviceName || !baseURL || !gatewayURL) {
    throw new Error("Missing required registration fields");
  }

  const payload = {
    serviceName,
    baseURL,
    healthCheckURL: healthCheckURL || `${baseURL}/health`
  };

  async function attemptRegistration() {
    try {
      await axios.post(`${gatewayURL}/register`, payload);
      console.log(`[Gateway Registration] Registered ${serviceName} -> ${baseURL}`);
      return true;
    } catch (err) {
      console.error(
        `[Gateway Registration] Failed: ${err.message}. Retrying in ${retryIntervalMs / 1000}s`
      );
      return false;
    }
  }

  // Initial attempt
  (async () => {
    while (!(await attemptRegistration())) {
      await new Promise(resolve => setTimeout(resolve, retryIntervalMs));
    }
  })();

  // Optional: gracefully deregister on shutdown
  async function deregister() {
    try {
      await axios.post(`${gatewayURL}/deregister`, { serviceName });
      console.log(`[Gateway Registration] Deregistered ${serviceName}`);
    } catch (err) {
      console.error(`[Gateway Registration] Deregistration failed: ${err.message}`);
    }
  }

  process.on("SIGINT", async () => {
    await deregister();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await deregister();
    process.exit(0);
  });
};
