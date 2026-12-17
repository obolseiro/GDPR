import { defineConfig } from "@playwright/test";
const baseURL = "http://localhost:5173";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  use: { baseURL, channel: process.env.USE_CHROME ? "chrome" : undefined },
  webServer: {
    command: "npm run dev -- --port 5173 --strictPort",
    url: baseURL,
    reuseExistingServer: true,
  },
});
