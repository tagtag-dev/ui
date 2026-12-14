import { describe, expect, it } from "vite-plus/test";
import * as data from "../entries/data";
import * as design from "../entries/design";
import * as feedback from "../entries/feedback";
import * as form from "../entries/form";
import * as layout from "../entries/layout";
import * as nav from "../entries/nav";
import * as permission from "../entries/permission";
import * as shell from "../entries/shell";

/**
 * 子路径入口用于按分组导入，避免从根入口拉取全部组件。
 * 这里只校验关键导出仍在，防止改组时漏改入口文件。
 */
const expectations: Record<string, { module: Record<string, unknown>; names: string[] }> = {
  shell: { module: shell, names: ["AppShell", "AppLauncher", "TabsBar"] },
  design: { module: design, names: ["DataTable", "EmptyState", "resolveUi"] },
  feedback: { module: feedback, names: ["Dialog", "Drawer", "Result"] },
  form: { module: form, names: ["Form", "SearchForm", "useSearchState"] },
  data: { module: data, names: ["Tree", "QrCode", "buildQrSvg"] },
  layout: { module: layout, names: ["Stack", "Grid", "Watermark"] },
  nav: { module: nav, names: ["Breadcrumb", "NavMenu"] },
  permission: { module: permission, names: ["Can"] },
};

describe("subpath entries", () => {
  for (const [entry, { module, names }] of Object.entries(expectations)) {
    it(`${entry} 暴露关键导出`, () => {
      for (const name of names) {
        expect(name in module, `${entry} 缺少 ${name}`).toBe(true);
      }
    });
  }
});
