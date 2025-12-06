const axios = require("axios");
const registry = require("./serviceRegistry");
const config = require("../config");

function checkHealth() {
  const services = registry.list();

  services.forEach(async service => {
    try {
      await axios.get(service.healthCheckURL, { timeout: 2000 });
      service.failures = 0;
    } catch (err) {
      service.failures++;
      console.warn(`Health check failed for ${service.serviceName} (${service.failures})`);

      if (service.failures >= config.health.failureThreshold) {
        registry.deregister(service.serviceName);
      }
    }
  });
}

module.exports = function startHealthChecks() {
  setInterval(checkHealth, config.health.intervalMs);
};
