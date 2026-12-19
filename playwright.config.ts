import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3410",
    channel: "chrome",
    reducedMotion: "reduce",
  },
  workers: 2,
  webServer: {
    command: "npm start -- --hostname 127.0.0.1 --port 3410",
    url: "http://127.0.0.1:3410",
    reuseExistingServer: !process.env.CI,
  },
});
