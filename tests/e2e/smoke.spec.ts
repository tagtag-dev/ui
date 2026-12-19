import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/docs",
  "/docs/cli",
  "/docs/getting-started",
  "/docs/components/data",
  "/docs/roadmap",
];

for (const path of routes) {
  test(`路由 ${path} 可访问且只有一个 h1`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).not.toBeEmpty();
  });
}

test("CLI 页面列出模板与 init 选项", async ({ page }) => {
  await page.goto("/docs/cli");
  await expect(page.getByRole("heading", { name: "CLI 脚手架", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "三个轻量模板" })).toBeVisible();
  await expect(page.locator("table tbody tr")).toHaveCount(5);
});

test("页面没有横向溢出", async ({ page }) => {
  await page.goto("/docs/components/data");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("组件文档页加载不产生控制台错误", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/docs/components/design-system");
  await expect(page.locator("h1")).toBeVisible();
  expect(errors).toEqual([]);
});
