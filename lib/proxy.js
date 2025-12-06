const { createProxyMiddleware } = require("http-proxy-middleware");
const registry = require("./serviceRegistry");

module.exports = function proxyHandler(req, res, next) {
  const serviceName = req.params.service;
  const service = registry.get(serviceName);

  if (!service) {
    return res.status(404).json({ error: "Service not registered" });
  }

  const proxy = createProxyMiddleware({
    target: service.baseURL,
    changeOrigin: true,
    pathRewrite: {
      [`^/api/${serviceName}`]: ""  // strip prefix
    }
  });

  return proxy(req, res, next);
};
