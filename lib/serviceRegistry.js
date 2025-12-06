class ServiceRegistry {
  constructor() {
    this.services = new Map();  // serviceName -> { baseURL, healthCheckURL, failures }
  }

  register(serviceName, baseURL, healthCheckURL) {
    this.services.set(serviceName, {
      serviceName,
      baseURL,
      healthCheckURL,
      failures: 0
    });
    console.log(`Registered service: ${serviceName} -> ${baseURL}`);
  }

  deregister(serviceName) {
    this.services.delete(serviceName);
    console.log(`Deregistered: ${serviceName}`);
  }

  get(serviceName) {
    return this.services.get(serviceName);
  }

  list() {
    return [...this.services.values()];
  }
}

module.exports = new ServiceRegistry();
