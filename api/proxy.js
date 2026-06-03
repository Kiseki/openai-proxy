const http = require("https");
const ALLOWED_HOST = "api.openai.com";

module.exports = async (req, res) => {
  const url = new URL(req.url, `https://${req.headers.host}`);
  url.host = ALLOWED_HOST;
  url.port = 443;
  url.protocol = "https:";
  const headers = { ...req.headers };
  delete headers.host;
  const options = { method: req.method, headers, timeout: 60000 };
  const proxyReq = http.request(url, options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxyReq.on("error", () => {
    res.status(500).json({ error: "Proxy error" });
  });
  if (req.method !== "GET" && req.method !== "HEAD") {
    req.pipe(proxyReq);
  } else {
    proxyReq.end();
  }
};
