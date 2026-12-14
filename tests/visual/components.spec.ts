import { expect, test, type Page } from "@playwright/test";

const THEME_KEY = "tagtag-docs:theme";

async function openPreview(
  page: Page,
  options: {
    route: string;
    section: string;
    mode: "light" | "dark";
    wait?: number;
  },
): Promise<ReturnType<Page["locator"]>> {
  const { route, section, mode, wait = 400 } = options;
  await page.addInitScript(
    ({ key, theme }) => window.localStorage.setItem(key, JSON.stringify(theme)),
    { key: THEME_KEY, theme: { mode, gradients: false } },
  );
  await page.goto(route, { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveClass(mode === "dark" ? /dark/ : /light/);
  const panel = page.locator(`${section} [data-docs-preview]`);
  await expect(panel).toBeVisible();
  await page.waitForTimeout(wait);
  return panel;
}

test("Chart 浅色视觉基线", async ({ page }) => {
  const panel = await openPreview(page, {
    route: "/docs/components/data",
    section: "#section-chart",
    mode: "light",
    wait: 1200,
  });
  await expect(panel).toHaveScreenshot("chart-light.png");
});

test("Chart 深色视觉基线", async ({ page }) => {
  const panel = await openPreview(page, {
    route: "/docs/components/data",
    section: "#section-chart",
    mode: "dark",
    wait: 1200,
  });
  await expect(panel).toHaveScreenshot("chart-dark.png");
});

test("DataTable 视觉基线", async ({ page }) => {
  const panel = await openPreview(page, {
    route: "/docs/components/design-system",
    section: "#section-datatable",
    mode: "light",
  });
  await expect(panel).toHaveScreenshot("data-table-light.png");
});
