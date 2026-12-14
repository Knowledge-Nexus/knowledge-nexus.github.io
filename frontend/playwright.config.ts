import { defineConfig, devices } from "@playwright/test";

// Local (contentor com Chromium pré-instalado): PW_CHROMIUM_PATH=/opt/pw-browsers/chromium.
// Com um proxy para a rede (o teste do Java vai ao CheerpJ): PW_PROXY=http://… .
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;
const proxy = process.env.PW_PROXY
  ? { server: process.env.PW_PROXY, bypass: "localhost,127.0.0.1" }
  : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  use: {
    baseURL: "http://localhost:4173",
    locale: "pt-PT",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], launchOptions: { executablePath, proxy } },
    },
  ],
  webServer: {
    command: "pnpm build && pnpm preview --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
