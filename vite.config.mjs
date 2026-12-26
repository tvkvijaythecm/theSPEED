import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import measure from "./api/measure.js";

function setup(server) {
  server.middlewares.use("/api/measure", measure);
}

export default {
  plugins: [
    {
      name: "offline-shell",
      generateBundle(_, bundle) {
        const files = ["/", "/manifest.webmanifest", "/icon-180.png", "/icon-192.png", "/icon-512.png",
          ...Object.keys(bundle).filter(path => path.startsWith("assets/")).map(path => "/" + path)];
        const worker = readFileSync("sw.js", "utf8");
        const hash = createHash("sha256").update(JSON.stringify(files)).update(worker)
          .update(readFileSync("index.html")).update(readFileSync("public/manifest.webmanifest")).digest("hex");
        this.emitFile({ type: "asset", fileName: "sw.js",
          source: `const version = "thespeed-${hash}", files = ${JSON.stringify(files)};\n${worker}` });
      },
    },
    { name: "measure", configureServer: setup, configurePreviewServer: setup },
  ],
};
