/* eslint-disable typescript/no-floating-promises -- node:test 用例注册即返回 Promise */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, describe, it } from "node:test";
import { defaultExampleRef, exampleSource } from "../src/example.mjs";
import { detectPackageManager, findWorkspaceRoot, satisfiesVersion } from "../src/utils.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(root, "bin", "tagtag.mjs");
const examplesRoot = join(root, "..", "..", "examples");
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const sandboxes = [];

function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), "tagtag-cli-"));
  sandboxes.push(dir);
  return dir;
}

/** 测试走本地示例目录，不依赖网络与发布标签。 */
function localExample(kind) {
  return { TAGTAG_EXAMPLE_TEMPLATE: join(examplesRoot, kind) };
}

function cli(args, cwd, env = {}) {
  return spawnSync(process.execPath, [bin, ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

after(() => {
  for (const dir of sandboxes) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("基础命令", () => {
  it("输出当前版本", () => {
    const result = cli(["--version"]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), version);
  });

  it("帮助中包含全部子命令", () => {
    const result = cli(["--help"]);
    assert.equal(result.status, 0);
    for (const word of ["init", "example", "doctor", "templates", "blank", "vue", "nuxt"]) {
      assert.match(result.stdout, new RegExp(word));
    }
  });

  it("列出模板与别名", () => {
    const result = cli(["templates"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /blank/);
    assert.match(result.stdout, /example vue/);
    assert.match(result.stdout, /example nuxt/);
    assert.match(result.stdout, /admin → vue/);
    assert.match(result.stdout, /（默认）/);
    assert.doesNotMatch(result.stdout, /vue-full/);
  });

  it("未知命令返回非零退出码", () => {
    const result = cli(["nope"]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /未知命令/);
  });
});

describe("init", () => {
  it("生成 blank 模板并写入关键依赖", () => {
    const cwd = sandbox();
    const result = cli(["init", "my-app", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "my-app");
    for (const file of [
      "package.json",
      "index.html",
      "vite.config.ts",
      "tsconfig.json",
      "env.d.ts",
      ".gitignore",
      "README.md",
      "src/main.ts",
      "src/routes.ts",
      "src/pages/Home.vue",
      "src/styles.css",
      "pnpm-workspace.yaml",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }

    const pkg = readJson(join(dir, "package.json"));
    assert.equal(pkg.name, "my-app");
    for (const name of ["@tagjs/core", "@tagjs/ui", "vue", "vue-router", "pinia", "ofetch"]) {
      assert.ok(pkg.dependencies[name], `dependencies 缺少 ${name}`);
    }
    for (const name of ["@nuxt/ui", "tailwindcss", "vite-plus", "@vitejs/plugin-vue"]) {
      assert.ok(pkg.devDependencies[name], `devDependencies 缺少 ${name}`);
    }
    // vite-plus 必须精确锁定：它内置的 vite 是精确版本，用 ^ 可能引入第二份内核。
    assert.match(pkg.devDependencies["vite-plus"], /^\d+\.\d+\.\d+$/);
    // check 必须真正检查 .vue 类型，而不是只跑格式与 lint。
    assert.equal(pkg.scripts.typecheck, "vue-tsc --noEmit");
    assert.equal(pkg.scripts.check, "vue-tsc --noEmit && vp check");
    assert.ok(pkg.devDependencies["vue-tsc"], "devDependencies 缺少 vue-tsc");

    const main = readFileSync(join(dir, "src/main.ts"), "utf8");
    assert.match(main, /createTagTagApp/);
    assert.doesNotMatch(main, /createApp\(/);
    const readme = readFileSync(join(dir, "README.md"), "utf8");
    assert.match(readme, /src\/routes\.ts/);
    // 空白模板没有登录与后台模块，README 不能照搬轻量后台的说明。
    assert.doesNotMatch(readme, /演示账号|auth\/mock|AdminLayout/);

    // pnpm 9/10 要求 pnpm-workspace.yaml 必须带 packages 字段，否则 install 直接报错。
    assert.match(readFileSync(join(dir, "pnpm-workspace.yaml"), "utf8"), /^packages:/m);
    assert.doesNotMatch(readFileSync(join(dir, "pnpm-workspace.yaml"), "utf8"), /nuxt>vite/);

    const viteConfig = readFileSync(join(dir, "vite.config.ts"), "utf8");
    assert.match(viteConfig, /dedupe/);
    assert.match(viteConfig, /themeBoot/);
    // 轻量模板也要有可用内容，而不是只有一个空卡片。
    assert.match(viteConfig, /clientBundle/);
    const home = readFileSync(join(dir, "src/pages/Home.vue"), "utf8");
    assert.match(home, /接下来做什么/);
    assert.match(home, /i-lucide-route/);
  });

  it("生成的 @tagjs 依赖跟随 core/ui 版本而不是 CLI 版本", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "pinned", "--no-install", "--no-git"], cwd).status, 0);
    const pkg = readJson(join(cwd, "pinned", "package.json"));
    const core = readJson(join(root, "..", "core", "package.json"));
    const ui = readJson(join(root, "..", "ui", "package.json"));
    assert.equal(pkg.dependencies["@tagjs/core"], `^${core.version}`);
    assert.equal(pkg.dependencies["@tagjs/ui"], `^${ui.version}`);
  });

  it("生成 vue 后台模板并提供侧栏与路由", () => {
    const cwd = sandbox();
    const result = cli(["init", "back-office", "-t", "vue", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "back-office");
    for (const file of [
      "src/router.ts",
      "src/layouts/AdminLayout.vue",
      "src/pages/Login.vue",
      "src/pages/Dashboard.vue",
      "src/pages/Users.vue",
      "src/pages/Departments.vue",
      "src/pages/Menus.vue",
      "src/pages/Settings.vue",
      "src/auth/mock.ts",
      "src/data/admin.ts",
      "src/stores/admin.ts",
      "src/utils/menu.ts",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }
    const pkg = readJson(join(dir, "package.json"));
    assert.equal(pkg.scripts.typecheck, "vue-tsc --noEmit");
    assert.equal(pkg.scripts.check, "vue-tsc --noEmit && vp check");
    assert.ok(pkg.devDependencies["vue-tsc"], "devDependencies 缺少 vue-tsc");

    const viteConfig = readFileSync(join(dir, "vite.config.ts"), "utf8");
    assert.match(viteConfig, /codeSplitting/);
    assert.match(viteConfig, /includeDependenciesRecursively: false/);
    assert.doesNotMatch(viteConfig, /chunkSizeWarningLimit/);

    const router = readFileSync(join(dir, "src/router.ts"), "utf8");
    assert.match(router, /RouteRecordRaw/);
    assert.match(router, /name: "login"/);
    assert.match(router, /permission: "user:view"/);
    assert.match(router, /permission: "menu:view"/);
    const main = readFileSync(join(dir, "src/main.ts"), "utf8");
    assert.match(main, /createTagTagApp/);
    // 轻量后台要能真实登录：关闭 demo，挂本地 mock 适配器。
    assert.match(main, /demo: false/);
    assert.match(main, /createMockAuthAdapter/);
    const login = readFileSync(join(dir, "src/pages/Login.vue"), "utf8");
    assert.match(login, /admin123/);
    // 登录后的 redirect 只允许站内路径，避免开放重定向。
    assert.match(login, /safeRedirect/);
    assert.match(readFileSync(join(dir, "src/pages/Dashboard.vue"), "utf8"), /最近动态/);
    const users = readFileSync(join(dir, "src/pages/Users.vue"), "utf8");
    assert.match(users, /新增用户/);
    assert.match(users, /v-permission/);
    assert.match(users, /账号已存在/);
    // 删除最后一个用户后，失效的部门筛选值要回到「全部」，否则列表卡在空结果。
    assert.match(users, /watch\(departmentFilterOptions/);
    const departments = readFileSync(join(dir, "src/pages/Departments.vue"), "utf8");
    assert.match(departments, /组织架构/);
    assert.match(departments, /部门编码已存在/);
    assert.match(departments, /同步迁移成员|department: name/);
    // 编辑部门时不能把上级设成自己的下级。
    assert.match(departments, /descendants/);
    const layout = readFileSync(join(dir, "src/layouts/AdminLayout.vue"), "utf8");
    assert.match(layout, /buildMenuNavigation/);
    assert.doesNotMatch(layout, /const nav = \[/);
    const menus = readFileSync(join(dir, "src/pages/Menus.vue"), "utf8");
    assert.match(menus, /菜单树/);
    assert.match(menus, /validateMenuDraft/);
    assert.match(menus, /byOrder/);
    assert.match(menus, /rows\.value\.find/);
    assert.match(menus, /重置演示数据/);
    const menuUtils = readFileSync(join(dir, "src/utils/menu.ts"), "utf8");
    assert.match(menuUtils, /type === "menu"/);
    assert.match(menuUtils, /不能把菜单挂到自己的下级/);
    const readme = readFileSync(join(dir, "README.md"), "utf8");
    assert.match(readme, /务必保留 `demo: false`/);
    assert.doesNotMatch(readme, /`auth`、`demo: false`/);
    assert.match(readFileSync(join(dir, "src/pages/Settings.vue"), "utf8"), /UFormField/);
  });

  it("生成 nuxt 后台模板并接入 @tagjs/ui/nuxt", () => {
    const cwd = sandbox();
    const result = cli(["init", "nuxt-back", "-t", "nuxt", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "nuxt-back");
    for (const file of [
      "nuxt.config.ts",
      "tsconfig.json",
      "app/app.vue",
      "app/assets/main.css",
      "app/layouts/admin.vue",
      "app/middleware/auth.global.ts",
      "app/auth/mock.ts",
      "app/data/admin.ts",
      "app/stores/admin.ts",
      "app/utils/menu.ts",
      "app/pages/login.vue",
      "app/pages/index.vue",
      "app/pages/users.vue",
      "app/pages/departments.vue",
      "app/pages/menus.vue",
      "app/pages/settings.vue",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }

    const config = readFileSync(join(dir, "nuxt.config.ts"), "utf8");
    assert.match(config, /@tagjs\/ui\/nuxt/);
    assert.match(config, /@pinia\/nuxt/);
    assert.match(config, /ssr: false/);
    assert.match(config, /demo: false/);
    // 图标必须离线：关闭 Iconify 在线兜底并启用本地 clientBundle 扫描。
    assert.match(config, /provider: "none"/);
    assert.match(config, /clientBundle/);

    const app = readFileSync(join(dir, "app/app.vue"), "utf8");
    assert.match(app, /zh_cn/);
    assert.match(app, /MessageProvider/);
    assert.match(app, /Notification/);
    assert.match(app, /createMockAuthAdapter/);
    assert.match(readFileSync(join(dir, "app/middleware/auth.global.ts"), "utf8"), /getToken/);
    const menus = readFileSync(join(dir, "app/pages/menus.vue"), "utf8");
    assert.match(menus, /byOrder/);
    assert.match(menus, /rows\.value\.find/);
    assert.match(menus, /validateMenuDraft/);
    assert.match(readFileSync(join(dir, "app/utils/menu.ts"), "utf8"), /不能把菜单挂到自己的下级/);
    // Nuxt 用户页与 Vue 版保持一致：失效的部门筛选自动回到「全部」。
    assert.match(
      readFileSync(join(dir, "app/pages/users.vue"), "utf8"),
      /watch\(departmentFilterOptions/,
    );

    const styles = readFileSync(join(dir, "app/assets/main.css"), "utf8");
    assert.match(styles, /@import "@tagjs\/ui\/styles\.css"/);
    const layout = readFileSync(join(dir, "app/layouts/admin.vue"), "utf8");
    assert.doesNotMatch(layout, /from "@tagjs\/core"/);
    assert.match(layout, /buildMenuNavigation/);
    assert.doesNotMatch(layout, /tagtag\.getToken/);
    assert.match(readFileSync(join(dir, "app/pages/users.vue"), "utf8"), /v-permission/);
    const nuxtReadme = readFileSync(join(dir, "README.md"), "utf8");
    assert.match(nuxtReadme, /演示账号/);
    assert.match(nuxtReadme, /保留 `nuxt\.config\.ts` 中的 `demo: false`/);

    const pkg = readJson(join(dir, "package.json"));
    for (const name of ["nuxt", "@pinia/nuxt", "@tagjs/core", "@tagjs/ui", "ofetch"]) {
      assert.ok(pkg.dependencies[name], `dependencies 缺少 ${name}`);
    }
    // nuxt.config.ts 的 Nitro hook 用到 node:fs/promises、node:path，类型来自 @types/node。
    assert.ok(pkg.devDependencies["@types/node"], "devDependencies 缺少 @types/node");
    assert.match(readFileSync(join(dir, "app/pages/index.vue"), "utf8"), /最近动态/);
    assert.match(readFileSync(join(dir, "app/pages/settings.vue"), "utf8"), /USwitch/);
    // 页面用 definePageMeta.title 声明标题，由 @tagjs/ui/nuxt 注入的插件拼上 titleSuffix。
    assert.match(readFileSync(join(dir, "app/pages/index.vue"), "utf8"), /title: "概览"/);
    assert.match(readFileSync(join(dir, "app/pages/users.vue"), "utf8"), /title: "用户管理"/);
    assert.match(readFileSync(join(dir, "app/pages/login.vue"), "utf8"), /title: "登录"/);
    assert.ok(!existsSync(join(dir, "index.html")), "nuxt 模板不应生成 index.html");
    assert.match(
      readFileSync(join(dir, "pnpm-workspace.yaml"), "utf8"),
      /"nuxt>vite": "8\.4\.2"/,
      "Nuxt 模板需固定 nuxt>vite 避免 rolldown 原生二进制错位",
    );
    assert.match(readFileSync(join(dir, "nuxt.config.ts"), "utf8"), /devSourcemap/);
  });

  it("示例默认拉取框架版本对应的发布标签", () => {
    const coreVersion = readJson(join(root, "..", "core", "package.json")).version;
    assert.equal(defaultExampleRef(), `v${coreVersion}`);
    assert.equal(exampleSource("vue"), `github:tagtag-dev/ui/examples/vue#v${coreVersion}`);
    assert.equal(exampleSource("nuxt", "main"), "github:tagtag-dev/ui/examples/nuxt#main");
  });

  it("生成 vue 完整示例并改写项目名", () => {
    const cwd = sandbox();
    const result = cli(
      ["example", "vue", "full-admin", "--no-install", "--no-git"],
      cwd,
      localExample("vue"),
    );
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "full-admin");
    for (const file of [
      "index.html",
      "tsconfig.json",
      "src/bootstrap/index.ts",
      "src/router/index.ts",
      "src/config/app.ts",
      "build/config.ts",
      "src/layouts/AdminShell.vue",
      "src/pages/admin/Users.vue",
      "src/stores/admin.ts",
      "public/avatar-lin.svg",
      ".gitignore",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }
    assert.ok(!existsSync(join(dir, "src/demo")), "生成项目不应保留 demo 中间层");

    const router = readFileSync(join(dir, "src/router/index.ts"), "utf8");
    assert.match(router, /@\/layouts\/AdminShell\.vue/);
    assert.match(router, /@\/pages\/admin\/Users\.vue/);
    assert.doesNotMatch(router, /@tagjs\/demo|\/demo\//);

    const app = readFileSync(join(dir, "src/config/app.ts"), "utf8");
    assert.match(app, /appName: "full-admin"/);
    assert.match(app, /APP_STORAGE_PREFIX = "full-admin"/);
    assert.doesNotMatch(app, /tagtag-example-vue/);

    const html = readFileSync(join(dir, "index.html"), "utf8");
    assert.match(html, /<title>FullAdmin<\/title>/);
    const envCode = readFileSync(join(dir, "src/config/env.ts"), "utf8");
    assert.match(envCode, /titleSuffix: env\.VITE_APP_TITLE_SUFFIX \|\| "FullAdmin"/);
    assert.match(envCode, /adminTitle: env\.VITE_APP_ADMIN_TITLE \|\| "FullAdmin"/);
    const envExample = readFileSync(join(dir, ".env.example"), "utf8");
    assert.match(envExample, /^VITE_APP_TITLE_SUFFIX=FullAdmin$/m);
    assert.match(envExample, /^VITE_APP_ADMIN_TITLE=FullAdmin$/m);

    const build = readFileSync(join(dir, "build/config.ts"), "utf8");
    assert.match(build, /node_modules\/@tagjs\/ui\/src/);
    assert.doesNotMatch(build, /\.\.\/\.\.\/packages\/ui/);

    const pkg = readJson(join(dir, "package.json"));
    assert.equal(pkg.name, "full-admin");
    assert.ok(pkg.dependencies.echarts, "完整示例需要 echarts");
    // ofetch 是 @tagjs/core 的 peer，显式声明才能让 npm/yarn 也装上。
    assert.ok(pkg.dependencies.ofetch, "完整示例需要声明 ofetch");
    assert.equal(pkg.scripts.typecheck, "vue-tsc --noEmit");
    assert.equal(pkg.scripts.check, "vue-tsc --noEmit && vp check");
    assert.ok(pkg.devDependencies["vue-tsc"], "完整 Vue 示例也需要 vue-tsc 做 .vue 类型检查");
    assert.match(pkg.packageManager, /^pnpm@\d+\./);
    assert.match(readFileSync(join(dir, "tsconfig.json"), "utf8"), /"@\/\*"/);
    assert.match(readFileSync(join(dir, "README.md"), "utf8"), /^# full-admin/);
  });

  it("生成 nuxt 完整示例并拍平共享视图引用", () => {
    const cwd = sandbox();
    const result = cli(
      ["example", "nuxt", "full-nuxt", "--no-install", "--no-git", "--pm", "npm"],
      cwd,
      localExample("nuxt"),
    );
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "full-nuxt");
    for (const file of [
      "app/layouts/admin.vue",
      "app/pages/admin/users/index.vue",
      "app/views/admin/Users.vue",
      "app/shells/AdminShell.vue",
      "app/middleware/auth.global.ts",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }
    assert.ok(!existsSync(join(dir, "app/demo")), "生成项目不应保留 demo 中间层");

    const users = readFileSync(join(dir, "app/pages/admin/users/index.vue"), "utf8");
    assert.match(users, /~\/views\/admin\/Users\.vue/);
    const layout = readFileSync(join(dir, "app/layouts/admin.vue"), "utf8");
    assert.match(layout, /~\/shells\/AdminShell\.vue/);
    const config = readFileSync(join(dir, "nuxt.config.ts"), "utf8");
    assert.doesNotMatch(config, /@tagjs\/demo/);
    const css = readFileSync(join(dir, "app/assets/main.css"), "utf8");
    assert.match(css, /@source "\.\.\/\*\*\/\*\.\{vue,ts\}"/);
    assert.doesNotMatch(css, /demo/);

    const app = readFileSync(join(dir, "app/config/app.ts"), "utf8");
    assert.match(app, /APP_NAME = "full-nuxt"/);
    assert.match(app, /APP_STORAGE_PREFIX = "full-nuxt"/);
    const envCode = readFileSync(join(dir, "app/config/env.ts"), "utf8");
    assert.match(envCode, /titleSuffix: "FullNuxt"/);
    assert.match(envCode, /adminTitle: "FullNuxt"/);

    const pkg = readJson(join(dir, "package.json"));
    assert.equal(pkg.name, "full-nuxt");
    assert.ok(pkg.dependencies.uqr, "Nuxt 完整示例需要 uqr");
    assert.equal(pkg.scripts.postinstall, "nuxt prepare");
    // README 命令跟随所选包管理器，且不再生成 pnpm-workspace.yaml。
    assert.match(readFileSync(join(dir, "README.md"), "utf8"), /npm run dev/);
    assert.ok(!existsSync(join(dir, "pnpm-workspace.yaml")));
  });

  it("example 省略目录时使用示例默认名", () => {
    const cwd = sandbox();
    const result = cli(["example", "vue", "--no-install", "--no-git"], cwd, localExample("vue"));
    assert.equal(result.status, 0, result.stderr);
    const dir = join(cwd, "tagtag-example-vue");
    assert.equal(readJson(join(dir, "package.json")).name, "tagtag-example-vue");
    assert.match(readFileSync(join(dir, "README.md"), "utf8"), /^# tagtag-example-vue/);
  });

  it("example 拒绝未知类型、-t 与非空目录", () => {
    const cwd = sandbox();
    const unknown = cli(["example", "svelte", "--no-install", "--no-git"], cwd);
    assert.equal(unknown.status, 1);
    assert.match(unknown.stderr, /未知示例/);

    const withTemplate = cli(["example", "vue", "-t", "vue", "--no-install", "--no-git"], cwd);
    assert.equal(withTemplate.status, 1);
    assert.match(withTemplate.stderr, /不需要 -t/);

    const dir = join(cwd, "occupied-example");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "keep.txt"), "x");
    const blocked = cli(
      ["example", "vue", "occupied-example", "--no-install", "--no-git"],
      cwd,
      localExample("vue"),
    );
    assert.equal(blocked.status, 1);
    assert.match(blocked.stderr, /目录非空/);

    const forced = cli(
      ["example", "vue", "occupied-example", "--force", "--no-install", "--no-git"],
      cwd,
      localExample("vue"),
    );
    assert.equal(forced.status, 0, forced.stderr);
    assert.ok(existsSync(join(dir, "keep.txt")));
    assert.ok(existsSync(join(dir, "src/config/app.ts")));
  });

  it("完整示例快照与 apps/* 同步", () => {
    const result = spawnSync(
      process.execPath,
      [join(root, "scripts", "sync-examples.mjs"), "--check"],
      {
        cwd: root,
        encoding: "utf8",
      },
    );
    assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  });

  it("支持模板别名 admin → vue", () => {
    const cwd = sandbox();
    const result = cli(["init", "legacy-name", "-t", "admin", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(join(cwd, "legacy-name", "src", "router.ts")));
  });

  it("非 pnpm 时不写 pnpm-workspace.yaml", () => {
    const cwd = sandbox();
    const result = cli(["init", "npm-app", "--pm", "npm", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(!existsSync(join(cwd, "npm-app", "pnpm-workspace.yaml")));
  });

  it("--no-install 仍在下一步提示安装命令", () => {
    const cwd = sandbox();
    const result = cli(["init", "later-install", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /依赖尚未安装/);
    assert.match(result.stdout, /pnpm install/);
    assert.match(result.stdout, /pnpm dev/);
  });

  it("项目名转为合法包名", () => {
    const cwd = sandbox();
    const result = cli(["init", "my-app", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const pkg = readJson(join(cwd, "my-app", "package.json"));
    assert.equal(pkg.name, "my-app");
  });

  it("拒绝非法项目名", () => {
    const cwd = sandbox();
    const result = cli(["init", "My_App", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /小写/);
  });

  it("拒绝非空目录，--force 可覆盖", () => {
    const cwd = sandbox();
    const dir = join(cwd, "occupied");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "keep.txt"), "x");

    const blocked = cli(["init", "occupied", "--no-install", "--no-git"], cwd);
    assert.equal(blocked.status, 1);
    assert.match(blocked.stderr, /目录非空/);

    const forced = cli(["init", "occupied", "--no-install", "--no-git", "--force"], cwd);
    assert.equal(forced.status, 0, forced.stderr);
    assert.ok(existsSync(join(dir, "package.json")));
    assert.ok(existsSync(join(dir, "keep.txt")));
  });

  it("未知模板返回非零退出码", () => {
    const cwd = sandbox();
    const result = cli(["init", "x-app", "-t", "vapor", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /未知模板/);
  });

  it("支持多级路径，包名取末段", () => {
    const cwd = sandbox();
    const result = cli(["init", "apps/admin", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const pkg = readJson(join(cwd, "apps", "admin", "package.json"));
    assert.equal(pkg.name, "admin");
    assert.match(result.stdout, /cd apps\/admin/);
  });

  it("多级路径里的 . 会被归一化", () => {
    const cwd = sandbox();
    const result = cli(["init", "./apps/./admin", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(join(cwd, "apps", "admin", "package.json")));
    assert.match(result.stdout, /cd apps\/admin/);
    assert.doesNotMatch(result.stdout, /\.\//);
  });

  it("支持 scoped 包名", () => {
    const cwd = sandbox();
    const result = cli(["init", "@acme/portal", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const pkg = readJson(join(cwd, "portal", "package.json"));
    assert.equal(pkg.name, "@acme/portal");
  });

  it("支持在当前目录初始化", () => {
    const cwd = sandbox();
    const result = cli(["init", ".", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const pkg = readJson(join(cwd, "package.json"));
    assert.match(pkg.name, /^[a-z0-9][a-z0-9._-]*$/);
    assert.ok(!result.stdout.includes("cd "), "当前目录无需 cd");
  });

  it("拒绝绝对路径与 .. 路径", () => {
    const cwd = sandbox();
    const absolute = cli(["init", "/tmp/escape", "--no-install", "--no-git"], cwd);
    assert.equal(absolute.status, 1);
    assert.match(absolute.stderr, /相对路径/);

    const parent = cli(["init", "../escape", "--no-install", "--no-git"], cwd);
    assert.equal(parent.status, 1);
    assert.match(parent.stderr, /\.\./);
  });

  it("输出生成的文件清单", () => {
    const cwd = sandbox();
    const result = cli(["init", "listed", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /  src\/main\.ts/);
    assert.match(result.stdout, /  package\.json/);
    // pnpm 项目额外写入的 workspace 文件也计入清单。
    assert.match(result.stdout, /  pnpm-workspace\.yaml/);
  });

  it("README 命令跟随所选包管理器", () => {
    const cwd = sandbox();
    const result = cli(["init", "npm-readme", "--pm", "npm", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const readme = readFileSync(join(cwd, "npm-readme", "README.md"), "utf8");
    assert.match(readme, /npm run dev/);
    assert.doesNotMatch(readme, /pnpm/);
  });

  it("默认把 git 仓库初始化为 main 分支", () => {
    const cwd = sandbox();
    const result = cli(["init", "git-app", "--no-install"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const dir = join(cwd, "git-app");
    if (!existsSync(join(dir, ".git"))) return;
    const head = spawnSync("git", ["symbolic-ref", "--short", "HEAD"], {
      cwd: dir,
      encoding: "utf8",
    });
    assert.equal(head.stdout.trim(), "main");
  });

  it("模板默认忽略 .env 且不重复", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "env-app", "--no-install", "--no-git"], cwd).status, 0);
    const ignore = readFileSync(join(cwd, "env-app", ".gitignore"), "utf8");
    assert.equal(ignore.match(/^\.env$/gm)?.length, 1);
  });

  it("scoped 包名的存储前缀与标题已规范化", () => {
    const cwd = sandbox();
    const result = cli(["init", "@acme/portal", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const dir = join(cwd, "portal");
    assert.match(readFileSync(join(dir, "src/main.ts"), "utf8"), /storagePrefix: "acme-portal"/);
    assert.match(readFileSync(join(dir, "vite.config.ts"), "utf8"), /storagePrefix: "acme-portal"/);
    assert.match(readFileSync(join(dir, "index.html"), "utf8"), /<title>Portal<\/title>/);
  });

  it("package.json 记录生成时使用的 packageManager", () => {
    const cwd = sandbox();
    const result = cli(["init", "managed", "--pm", "npm", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    const pkg = readJson(join(cwd, "managed", "package.json"));
    assert.match(pkg.packageManager, /^npm@\d+\./);
    // oxfmt 固定 package.json 键顺序，packageManager 必须在最后，生成的项目才能直接 `vp check`。
    assert.equal(Object.keys(pkg).at(-1), "packageManager");
  });

  it("拒绝 Windows 保留名与 node_modules", () => {
    const cwd = sandbox();
    for (const name of ["con", "aux", "node_modules"]) {
      const result = cli(["init", name, "--no-install", "--no-git"], cwd);
      assert.equal(result.status, 1, `${name} 应被拒绝`);
      assert.match(result.stderr, /保留名|不能是/);
    }
  });

  it("拒绝以点结尾的名称", () => {
    const cwd = sandbox();
    const result = cli(["init", "my-app.", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /以 \. 结尾/);
  });

  it("目标是文件时给出可读错误", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "occupied-file"), "x");
    const result = cli(["init", "occupied-file", "--force", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /不是目录/);
  });

  it("父级路径是文件时写入失败给出提示", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "blocked"), "x");
    const result = cli(["init", "blocked/app", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /无法写入/);
  });

  it("workspace 子目录不再写 pnpm-workspace.yaml", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "root", private: true }));
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n");
    const result = cli(["init", "apps/admin", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(!existsSync(join(cwd, "apps", "admin", "pnpm-workspace.yaml")));
    assert.match(result.stdout, /跳过 pnpm-workspace\.yaml/);
  });

  it("拒绝多余的参数，避免生成到错误目录", () => {
    const cwd = sandbox();
    const result = cli(["init", "apps", "admin", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /多余的参数：admin/);
    assert.ok(!existsSync(join(cwd, "apps")));
  });

  it("包管理器不可用时提示，但仍生成文件", () => {
    const cwd = sandbox();
    const result = cli(["init", "no-pm", "--pm", "bun", "--no-install", "--no-git"], cwd, {
      PATH: "",
    });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /未检测到可用的 bun/);
    assert.ok(existsSync(join(cwd, "no-pm", "package.json")));
  });

  it("拒绝原型链上的包管理器与模板名", () => {
    const cwd = sandbox();
    for (const args of [
      ["init", "proto-pm", "--pm", "constructor", "--no-install", "--no-git"],
      ["init", "proto-tpl", "-t", "constructor", "--no-install", "--no-git"],
    ]) {
      const result = cli(args, cwd);
      assert.equal(result.status, 1, args.join(" "));
    }
    assert.ok(!existsSync(join(cwd, "proto-pm")));
    assert.ok(!existsSync(join(cwd, "proto-tpl")));
  });

  it("名称错误信息不重复拼接输入", () => {
    const cwd = sandbox();
    const result = cli(["init", "bad.", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /以 \. 结尾/);
    assert.doesNotMatch(result.stderr, /bad\.：bad\./);
  });

  it("--force 不覆盖已有 pnpm-workspace.yaml", () => {
    const cwd = sandbox();
    const dir = join(cwd, "existing-ws");
    mkdirSync(dir, { recursive: true });
    const workspace = join(dir, "pnpm-workspace.yaml");
    writeFileSync(workspace, "packages:\n  - apps/*\n");
    writeFileSync(join(dir, "keep.txt"), "x");
    const result = cli(["init", "existing-ws", "--force", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(workspace, "utf8"), "packages:\n  - apps/*\n");
    assert.match(result.stdout, /保留已有的 pnpm-workspace\.yaml/);
  });
});

describe("doctor", () => {
  it("空目录只检查环境", () => {
    const result = cli(["doctor"], sandbox());
    assert.match(result.stdout, /Node /);
    assert.match(result.stdout, /没有 package.json/);
  });

  it("识别已生成项目中未安装的依赖", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "doc-app", "--no-install", "--no-git"], cwd).status, 0);
    const result = cli(["doctor"], join(cwd, "doc-app"));
    assert.match(result.stdout, /未安装 @tagjs\/ui/);
    assert.equal(result.status, 1);
  });

  it("完整示例不误报 peer 依赖与拆分后的构建配置", () => {
    const cwd = sandbox();
    const init = cli(
      ["example", "vue", "full-check", "--no-install", "--no-git"],
      cwd,
      localExample("vue"),
    );
    assert.equal(init.status, 0, init.stderr);
    const result = cli(["doctor"], join(cwd, "full-check"));
    // ofetch 已显式声明；插件注册在 build/config.ts，不应因 vite.config.ts 是薄入口而误报。
    assert.doesNotMatch(result.stdout, /未声明/);
    assert.match(result.stdout, /build\/config\.ts 已注册 @tagjs\/ui\/vite/);
    assert.doesNotMatch(result.stdout, /未注册 @tagjs\/ui\/vite/);
  });

  it("检查生成项目的入口文件", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "entry-app", "--no-install", "--no-git"], cwd).status, 0);
    const result = cli(["doctor"], join(cwd, "entry-app"));
    assert.match(result.stdout, /id="app" 挂载节点/);
    assert.match(result.stdout, /已引用 \/src 入口脚本/);
  });

  it("缺少 index.html 时报告问题", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "no-entry", private: true }));
    const result = cli(["doctor", "--json"], cwd);
    assert.equal(result.status, 1);
    const report = JSON.parse(result.stdout);
    assert.ok(report.problems.includes("缺少 index.html"));
  });

  it("Nuxt 项目检查 app/app.vue", () => {
    const cwd = sandbox();
    const init = cli(["init", "nuxt-entry", "-t", "nuxt", "--no-install", "--no-git"], cwd);
    assert.equal(init.status, 0, init.stderr);
    const result = cli(["doctor"], join(cwd, "nuxt-entry"));
    assert.match(result.stdout, /app\/app\.vue 存在/);
  });

  it("workspace 根目录只检查环境", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "root", private: true }));
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n");
    const result = cli(["doctor"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /workspace 根目录/);
  });

  it("提示 @tagjs 包版本不一致", () => {
    const cwd = sandbox();
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({
        name: "mismatch-app",
        private: true,
        dependencies: { "@tagjs/core": "^0.0.1", "@tagjs/ui": "^0.0.2" },
      }),
    );
    const result = cli(["doctor"], cwd);
    assert.match(result.stdout, /@tagjs 包版本不一致/);
  });

  it("file: 依赖解析到同一版本时不误报版本不一致", () => {
    const cwd = sandbox();
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({
        name: "file-app",
        private: true,
        dependencies: {
          "@tagjs/core": "file:/tmp/pkgs/tagjs-core-0.0.1.tgz",
          "@tagjs/ui": "file:/tmp/pkgs/tagjs-ui-0.0.1.tgz",
        },
      }),
    );
    const result = cli(["doctor"], cwd);
    assert.doesNotMatch(result.stdout, /@tagjs 包版本不一致/);
  });

  it("--json 输出结构化结果并保留退出码", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "json-app", "--no-install", "--no-git"], cwd).status, 0);
    const result = cli(["doctor", "json-app", "--json"], cwd);
    assert.equal(result.status, 1);
    const report = JSON.parse(result.stdout);
    assert.equal(report.ok, false);
    assert.ok(report.problems.some((item) => item.includes("@tagjs/ui")));
    assert.ok(Array.isArray(report.checks));

    const healthy = cli(["doctor", "--json"], sandbox());
    assert.equal(healthy.status, 0);
    const emptyReport = JSON.parse(healthy.stdout);
    assert.equal(emptyReport.ok, true);
    assert.deepEqual(emptyReport.problems, []);
  });

  it("可以指定待检查目录", () => {
    const cwd = sandbox();
    assert.equal(cli(["init", "scan-me", "--no-install", "--no-git"], cwd).status, 0);
    const result = cli(["doctor", "scan-me"], cwd);
    assert.match(result.stdout, /未安装 @tagjs\/ui/);

    const missing = cli(["doctor", "nope"], cwd);
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /目录不存在/);
  });

  it("目标是文件时拒绝检查", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "not-dir"), "x");
    const result = cli(["doctor", "not-dir"], cwd);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /不是目录/);
  });

  it("入口是目录时报告问题而不是崩溃", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "dir-entry", private: true }));
    mkdirSync(join(cwd, "index.html"));
    writeFileSync(join(cwd, "vite.config.ts"), 'import ui from "@tagjs/ui/vite";\n');
    const result = cli(["doctor", "--json"], cwd);
    assert.equal(result.status, 1, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.ok(report.problems.includes("index.html 无法读取"));
  });

  it("配置缺失计入 problems 而不只是提示", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "broken", private: true }));
    writeFileSync(
      join(cwd, "index.html"),
      '<div id="app"></div><script type="module" src="/src/main.ts"></script>',
    );
    writeFileSync(join(cwd, "vite.config.ts"), "export default {};\n");
    const result = cli(["doctor", "--json"], cwd);
    assert.equal(result.status, 1);
    const report = JSON.parse(result.stdout);
    assert.ok(report.problems.includes("未注册 @tagjs/ui/vite 插件"));
    assert.ok(report.problems.includes("缺少样式入口"));
  });

  it("已安装的间接依赖不再报未声明", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "peer-app", private: true }));
    const ofetch = join(cwd, "node_modules", "ofetch");
    mkdirSync(ofetch, { recursive: true });
    writeFileSync(
      join(ofetch, "package.json"),
      JSON.stringify({ name: "ofetch", version: "1.5.1" }),
    );
    const result = cli(["doctor", "--json"], cwd);
    const report = JSON.parse(result.stdout);
    assert.ok(!report.problems.some((item) => item.includes("ofetch")));
  });

  it("向上解析 workspace 根安装的依赖", () => {
    const cwd = sandbox();
    const app = join(cwd, "apps", "web");
    mkdirSync(app, { recursive: true });
    writeFileSync(
      join(app, "package.json"),
      JSON.stringify({ name: "web", private: true, dependencies: { vue: "^3.5.0" } }),
    );
    const vue = join(cwd, "node_modules", "vue");
    mkdirSync(vue, { recursive: true });
    writeFileSync(join(vue, "package.json"), JSON.stringify({ name: "vue", version: "3.5.47" }));
    const result = cli(["doctor", "--json"], app);
    const report = JSON.parse(result.stdout);
    assert.ok(!report.problems.includes("未安装 vue"));
    assert.ok(report.checks.some((line) => line.includes("vue 3.5.47")));
  });
});

describe("utils", () => {
  it("satisfiesVersion 支持比较符、caret 与或运算", () => {
    assert.equal(satisfiesVersion("22.23.4", ">=22.22.3"), true);
    assert.equal(satisfiesVersion("22.10.0", ">=22.22.3"), false);
    // package.json 里常见运算符与版本号之间带空格的写法。
    assert.equal(satisfiesVersion("22.23.4", ">= 22.22.3"), true);
    assert.equal(satisfiesVersion("22.10.0", ">= 22.22.3"), false);
    assert.equal(satisfiesVersion("20.6.0", ">= 22 || >= 20.5"), true);
    assert.equal(satisfiesVersion("1.5.2", "^1.5.1"), true);
    assert.equal(satisfiesVersion("2.0.0", "^1.5.1"), false);
    assert.equal(satisfiesVersion("0.0.1", "^0.0.1"), true);
    assert.equal(satisfiesVersion("0.0.2", "^0.0.1"), false);
    assert.equal(satisfiesVersion("20.6.0", ">=22 || >=20.5"), true);
  });

  it("findWorkspaceRoot 只认 packages 非空的目录", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages: []\n");
    assert.equal(findWorkspaceRoot(cwd), undefined);
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages: [] # 单包项目\n");
    assert.equal(findWorkspaceRoot(cwd), undefined);
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n");
    assert.equal(findWorkspaceRoot(join(cwd, "apps", "x")), cwd);
  });

  it("findWorkspaceRoot 兼容 flow 写法的空数组与列表", () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), "packages: [ ]\n");
    assert.equal(findWorkspaceRoot(cwd), undefined);
    writeFileSync(join(cwd, "pnpm-workspace.yaml"), 'packages: ["apps/*", "packages/*"]\n');
    assert.equal(findWorkspaceRoot(join(cwd, "apps", "web")), cwd);
  });

  it("detectPackageManager 逐级向上识别 packageManager 与锁文件", () => {
    const agent = process.env.npm_config_user_agent;
    delete process.env.npm_config_user_agent;
    try {
      const cwd = sandbox();
      const app = join(cwd, "apps", "web");
      mkdirSync(app, { recursive: true });
      writeFileSync(
        join(cwd, "package.json"),
        JSON.stringify({ name: "root", packageManager: "yarn@4.5.0" }),
      );
      assert.equal(detectPackageManager(cwd), "yarn");
      assert.equal(detectPackageManager(app), "yarn");

      writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "root" }));
      writeFileSync(join(cwd, "bun.lock"), "");
      assert.equal(detectPackageManager(app), "bun");
    } finally {
      if (agent !== undefined) process.env.npm_config_user_agent = agent;
    }
  });

  it("空版本范围视为没有约束", () => {
    assert.equal(satisfiesVersion("1.2.3", ""), true);
    assert.equal(satisfiesVersion("1.2.3", "   "), true);
  });
});
