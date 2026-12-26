import measure from "./api/measure.js";

function setup(server) {
  server.middlewares.use("/api/measure", measure);
}

export default {
  plugins: [
    { name: "measure", configureServer: setup, configurePreviewServer: setup },
  ],
};
