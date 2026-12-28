import { defineConfig, devices } from "@playwright/test";

/**
 * 端到端冒烟：跨浏览器验证路由、标题语义与移动端无横向溢出。
 *
 * 视觉回归见 `playwright.config.ts`；两者分开，避免截图基线受浏览器差异影响。
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 1,
  timeout: 60_000,
  reporter: process.env.CI ? [["github"], ["line"]] : "list",
  use: {
    baseURL: "http://localhost:5181",
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    colorScheme: "light",
    // 本地不落 trace 产物，避免大量临时文件；CI 失败时仍保留用于排查。
    trace: process.env.CI ? "retain-on-failure" : "off",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // 允许与本地 5180 开发服务器并存：Vite+ 默认按项目加锁，只放行一个 dev 进程。
    command: "pnpm -C apps/docs dev --port 5181 --bypass-lock",
    url: "http://localhost:5181",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
