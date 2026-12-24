import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "click.spec.mjs",
  // One practice shop holds one order, so the tests take turns.
  workers: 1,
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure" },
  webServer: { command: "node app.mjs", url: "http://127.0.0.1:4173" },
});
