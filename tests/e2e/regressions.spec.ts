import { expect, test, type Page } from "@playwright/test";

/**
 * 针对已修复缺陷的回归用例：
 *
 * 1. Chart 首次进入即渲染 —— 守住 ECharts `use()` 只接受数组这一约定；
 * 2. 全站按钮不产生 RouterLink 注入错误 —— 守住 vue-router 单实例；
 * 3. Vue / Nuxt 模式切换的选中态与持久化 —— 守住头部切换样式与品牌图标；
 * 4. Vue / Nuxt 代码示例随模式切换；
 * 5. 组件文档的 Vue 示例均为完整 SFC —— 守住「查看源码」可复制完整组件；
 * 6. 全局消息经 MessageProvider 渲染 —— 守住 message 命令到 toast 的桥接。
 */

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

test("Chart 首次进入数据页即渲染且无控制台错误", async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto("/docs/components/data", { waitUntil: "networkidle" });

  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("canvas")).toHaveCount(1);

  const box = await canvas.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(0);
  expect(box?.height ?? 0).toBeGreaterThan(0);

  expect(errors.filter((message) => message.includes("Renderer 'undefined'"))).toEqual([]);
  expect(errors).toEqual([]);
});

test("全站导航按钮不产生 RouterLink 注入错误", async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toBeVisible();

  await page.getByRole("link", { name: "TAGTAG UI 首页" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/docs/getting-started", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toBeVisible();

  expect(errors).toEqual([]);
});

test("Vue / Nuxt 模式切换：选中态、品牌图标与持久化", async ({ page }) => {
  await page.goto("/docs/getting-started", { waitUntil: "networkidle" });

  const group = page.getByRole("group", { name: "文档模式" });
  const vue = group.locator('[title="Vue 模式"]');
  const nuxt = group.locator('[title="Nuxt 模式"]');

  await expect(vue).toHaveAttribute("aria-pressed", "true");
  await expect(nuxt).toHaveAttribute("aria-pressed", "false");
  await expect(vue).toHaveClass(/bg-primary/);
  await expect(nuxt).not.toHaveClass(/bg-primary/);

  for (const button of [vue, nuxt]) {
    const path = button.locator("svg path");
    await expect(path).toHaveCount(1);
    expect((await path.getAttribute("d"))?.length ?? 0).toBeGreaterThan(20);
  }

  await nuxt.click();
  await expect(nuxt).toHaveAttribute("aria-pressed", "true");
  await expect(vue).toHaveAttribute("aria-pressed", "false");
  await expect(nuxt).toHaveClass(/bg-primary/);
  await expect(vue).not.toHaveClass(/bg-primary/);

  expect(await page.evaluate(() => localStorage.getItem("tagtag-docs:mode"))).toBe("nuxt");

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator('[title="Nuxt 模式"]')).toHaveAttribute("aria-pressed", "true");
});

test("Vue / Nuxt 代码示例随模式切换", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("region", { name: "OrderListPage.vue 代码示例" })).toContainText(
    "import { DataTable, PageShell }",
  );

  await page.locator('[title="Nuxt 模式"]').click();
  const homeNuxt = page.getByRole("region", { name: "app/pages/orders/index.vue 代码示例" });
  await expect(homeNuxt).toContainText("TagPageShell");
  await expect(homeNuxt).toContainText("自动注册");

  await page.goto("/docs/i18n", { waitUntil: "networkidle" });
  const i18nNuxt = page.getByRole("region", { name: "app/app.vue 代码示例" });
  await expect(i18nNuxt).toContainText("NuxtPage");
  await expect(i18nNuxt).toContainText("<script setup");
  await expect(i18nNuxt).toContainText("<template>");

  await page.locator('[title="Vue 模式"]').click();
  const i18nVue = page.getByRole("region", { name: "App.vue 代码示例" });
  await expect(i18nVue).toContainText("RouterView");
  await expect(i18nVue).not.toContainText("NuxtPage");
  await expect(i18nVue).toContainText("<script setup");
  await expect(i18nVue).toContainText("<template>");
});

test("组件文档的 Vue 示例均为完整 SFC", async ({ page }) => {
  const pages = [
    "/docs/components/design-system",
    "/docs/components/shell",
    "/docs/components/form",
    "/docs/components/feedback",
    "/docs/components/data",
    "/docs/components/layout",
  ];

  for (const path of pages) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("button", { name: "查看源码" }).first()).toBeVisible();

    // 从后往前展开，避免每展开一个按钮后索引整体前移。
    const triggers = page.getByRole("button", { name: "查看源码" });
    const triggerCount = await triggers.count();
    for (let i = triggerCount - 1; i >= 0; i -= 1) {
      await triggers.nth(i).click();
    }

    const blocks = page.locator('[aria-label$=".vue 代码示例"]');
    const blockCount = await blocks.count();
    expect(blockCount, `${path} 应至少暴露一个 Vue 示例`).toBeGreaterThan(0);

    for (let i = 0; i < blockCount; i += 1) {
      const block = blocks.nth(i);
      const label = await block.getAttribute("aria-label");
      const text = (await block.textContent()) ?? "";
      expect(text, `${path} · ${label} 缺少 <script setup`).toContain("<script setup");
      expect(text, `${path} · ${label} 缺少 <template>`).toContain("<template>");
    }
  }
});

test("反馈页全局消息经 MessageProvider 渲染", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/docs/components/feedback", { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "成功", exact: true }).click();
  await expect(page.getByText("已保存", { exact: true })).toBeVisible();
  await expect(page.getByText("数据已同步到服务端。", { exact: true })).toBeVisible();

  // 离线环境下 Iconify 图标请求会失败，只校验运行时异常。
  expect(errors.filter((text) => !text.includes("Failed to load resource"))).toEqual([]);
});
