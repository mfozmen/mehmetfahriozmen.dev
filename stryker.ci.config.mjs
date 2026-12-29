import base from "./stryker.config.json" with { type: "json" };

// The pull request gate. Local runs use stryker.config.json and have no threshold.
const config = {
  ...base,
  thresholds: { break: 80 },
  concurrency: "100%",
  incremental: false,
};

export default config;
