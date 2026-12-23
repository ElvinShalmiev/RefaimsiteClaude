const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: ".",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  timeout: 20000,
  reporter: "list",
  use: { baseURL: "http://localhost:8124", reducedMotion: "reduce" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: { command: "python3 -m http.server 8124 --directory ..", stderr: "ignore", url: "http://localhost:8124", reuseExistingServer: !process.env.CI },
});
