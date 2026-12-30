/* eslint-disable typescript/no-floating-promises -- node:test 用例注册即返回 Promise */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import {
  buildMenuNavigation,
  flattenNavLinks,
  menuDescendants,
  normalizeMenuPath,
  validateMenuDraft,
} from "../templates/vue-lite/src/utils/menu.ts";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");

/** 直接读取模板里的真实种子数据（仅剥离 TS 类型，无运行期依赖），保证测试覆盖用户实际拿到的菜单树。 */
async function seedMenus() {
  const { menus } = await import("../templates/vue-lite/src/data/admin.ts");
  return menus.map((item) => ({ ...item }));
}

const allAccess = () => true;
const knownPaths = (paths) => (path) => paths.has(path);
const defaultRegistered = new Set(["/", "/users", "/departments", "/menus", "/settings"]);

describe("轻量后台菜单与侧栏导航", () => {
  it("菜单工具同时覆盖 Vue 与 Nuxt 两份模板，避免实现漂移", async () => {
    const vueSource = readFileSync(join(root, "templates/vue-lite/src/utils/menu.ts"), "utf8");
    const nuxtSource = readFileSync(join(root, "templates/nuxt-lite/app/utils/menu.ts"), "utf8");
    assert.equal(vueSource, nuxtSource);
    assert.doesNotThrow(() => seedMenus());
  });

  it("按菜单树分组与排序生成侧栏，按钮权限点不进入侧栏", async () => {
    const items = await seedMenus();
    const entries = buildMenuNavigation(items, allAccess, knownPaths(defaultRegistered));
    assert.deepEqual(
      entries.map((entry) => (entry.kind === "link" ? entry.item.label : `group:${entry.label}`)),
      ["概览", "group:系统管理", "系统设置"],
    );

    const links = flattenNavLinks(entries);
    assert.deepEqual(
      links.map((item) => item.to),
      ["/", "/users", "/departments", "/menus", "/settings"],
    );
    assert.ok(links.every((item) => !item.to.includes("user:create")));
    assert.ok(links.every((item) => item.icon.startsWith("i-lucide-")));
  });

  it("按账号权限、启用状态与已注册路由过滤；停用目录不会把下级提升到顶级", async () => {
    const items = await seedMenus();
    // 普通成员只有 dashboard:view 与 user:view。
    const userEntries = buildMenuNavigation(
      items,
      (code) => code === "dashboard:view" || code === "user:view",
      knownPaths(defaultRegistered),
    );
    assert.deepEqual(
      flattenNavLinks(userEntries).map((item) => item.to),
      ["/", "/users"],
    );

    // 停用「系统管理」目录后，其下的用户管理也不能单独冒出来。
    const disabledDir = items.map((item) =>
      item.id === "m-system" ? { ...item, enabled: false } : item,
    );
    const hiddenGroupEntries = buildMenuNavigation(
      disabledDir,
      allAccess,
      knownPaths(defaultRegistered),
    );
    assert.ok(!flattenNavLinks(hiddenGroupEntries).some((item) => item.to === "/users"));

    // 未注册路由与重复路径不进入侧栏；目录自身改名后分组标题同步变化。
    const custom = [
      ...items.map((item) => (item.id === "m-system" ? { ...item, name: "后台配置" } : item)),
      {
        id: "m-ghost",
        name: "幽灵页面",
        path: "/not-registered",
        type: "menu",
        permission: "",
        parentId: "",
        order: 99,
        enabled: true,
      },
    ];
    const entries = buildMenuNavigation(custom, allAccess, knownPaths(defaultRegistered));
    assert.ok(entries.some((entry) => entry.kind === "group" && entry.label === "后台配置"));
    assert.ok(!flattenNavLinks(entries).some((item) => item.to === "/not-registered"));
  });

  it("目录环数据不会让导航计算死循环", async () => {
    const items = await seedMenus();
    // 人工破坏数据：a 的父级是 b，b 的父级是 a。
    items.push(
      {
        id: "a",
        name: "A",
        path: "",
        type: "directory",
        permission: "",
        parentId: "b",
        order: 1,
        enabled: true,
      },
      {
        id: "b",
        name: "B",
        path: "",
        type: "directory",
        permission: "",
        parentId: "a",
        order: 2,
        enabled: true,
      },
    );
    assert.doesNotThrow(() => buildMenuNavigation(items, allAccess, knownPaths(defaultRegistered)));
    assert.equal(menuDescendants(items, "a").has("b"), true);
  });

  it("菜单校验限制父级类型、阻止成环并校验路由存在与路径唯一", async () => {
    const items = await seedMenus();
    const base = {
      items,
      editingId: null,
      registeredPaths: new Set([...defaultRegistered, "/billing"]),
    };

    const valid = validateMenuDraft({
      ...base,
      draft: {
        name: "成员页别名",
        path: "/users/",
        type: "menu",
        permission: "",
        parentId: "m-system",
        order: "0",
      },
    });
    // /users 已存在 -> 拒绝重复路径；改为未占用但已注册的 /settings 测试规范化。
    assert.equal(valid.ok, false);
    assert.match(valid.message, /已被其他菜单使用/);

    const normalized = validateMenuDraft({
      ...base,
      items: items.filter((item) => item.path !== "/settings"),
      draft: {
        name: "设置别名",
        path: "/settings/",
        type: "menu",
        permission: "settings:view",
        parentId: "m-system",
        order: 0,
      },
    });
    assert.equal(normalized.ok, true);
    assert.equal(normalized.value.path, "/settings");
    assert.equal(normalized.value.order, 1);

    const cases = [
      [
        { name: "未注册", path: "/missing", type: "menu", permission: "", parentId: "", order: 1 },
        /尚未在路由表中注册/,
      ],
      [
        {
          name: "挂在菜单下",
          path: "/billing",
          type: "menu",
          permission: "",
          parentId: "m-users",
          order: 1,
        },
        /只有目录类型/,
      ],
      [
        { name: "按钮无上级", path: "", type: "button", permission: "x:y", parentId: "", order: 1 },
        /按钮类型请选择所属页面/,
      ],
      [
        {
          name: "按钮挂目录",
          path: "",
          type: "button",
          permission: "x:y",
          parentId: "m-system",
          order: 1,
        },
        /按钮只能挂在具体页面菜单下/,
      ],
      [
        { name: "   ", path: "/users", type: "menu", permission: "", parentId: "", order: 1 },
        /请填写菜单名称/,
      ],
    ];
    for (const [draft, pattern] of cases) {
      const result = validateMenuDraft({ ...base, draft });
      assert.equal(result.ok, false, `应拒绝：${JSON.stringify(draft)}`);
      assert.match(result.message, pattern);
    }

    // 目录不能挂到自己下级（m-system -> m-users 下挂一个子目录，再把 m-system 移过去）。
    const nested = [
      ...items,
      {
        id: "sub-dir",
        name: "子目录",
        path: "",
        type: "directory",
        permission: "",
        parentId: "m-system",
        order: 9,
        enabled: true,
      },
    ];
    const cycle = validateMenuDraft({
      items: nested,
      editingId: "m-system",
      registeredPaths: defaultRegistered,
      draft: {
        name: "系统管理",
        path: "",
        type: "directory",
        permission: "",
        parentId: "sub-dir",
        order: 2,
      },
    });
    assert.equal(cycle.ok, false);
    assert.match(cycle.message, /不能把菜单挂到自己的下级/);
  });

  it("路径规范化只去除多余末尾斜杠，根路径保持不变", () => {
    assert.equal(normalizeMenuPath("/"), "/");
    assert.equal(normalizeMenuPath("  /users/// "), "/users");
  });
});
