import { randomBytes } from "node:crypto";
const data = randomBytes(4000000);
function setup(server) {
  server.middlewares.use("/measure", (req, res) => {
    res.setHeader("Cache-Control", "no-store,no-transform");
    res.setHeader("Content-Type", "application/octet-stream");
    if (req.method === "POST") {
      let n = 0;
      req.on("data", (chunk) => {
        n += chunk.length;
        if (n > 4000000) req.destroy();
      });
      req.on("end", () => res.end(String(n)));
    } else
      res.end(
        data.subarray(
          0,
          Math.min(
            data.length,
            Math.max(
              0,
              Number(
                new URL(req.url, "http://localhost").searchParams.get("n"),
              ) || 0,
            ),
          ),
        ),
      );
  });
}
export default {
  plugins: [
    { name: "measure", configureServer: setup, configurePreviewServer: setup },
  ],
};
