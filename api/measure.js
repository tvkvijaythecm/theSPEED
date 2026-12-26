const { randomBytes } = require("node:crypto");

// Keep each transfer under Vercel's 4.5 MB function payload limit.
const data = randomBytes(4_000_000);

module.exports = async function measure(req, res) {
  res.setHeader("Cache-Control", "no-store, no-transform");
  if (req.method === "GET") {
    const url = new URL(req.url, "http://localhost");
    const n = Number(url.searchParams.get("n"));
    if (!Number.isInteger(n) || n < 0 || n > data.length) {
      res.writeHead(400).end();
      return;
    }
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Length", n);
    res.end(data.subarray(0, n));
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405, { Allow: "GET, POST" }).end();
    return;
  }

  // Vercel can parse binary bodies before invocation. Vite passes a stream.
  let bytes = 0;
  if (Buffer.isBuffer(req.body)) {
    bytes = req.body.length;
  } else {
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > data.length) break;
    }
  }
  if (bytes > data.length) {
    res.writeHead(413).end();
    return;
  }
  res.setHeader("Content-Type", "text/plain");
  res.end(String(bytes));
};
