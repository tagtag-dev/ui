/* eslint-disable typescript/no-floating-promises -- node:test 用例注册即返回 Promise */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, describe, it } from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(root, "bin", "tagtag.mjs");
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const sandboxes = [];

function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), "tagtag-cli-"));
  sandboxes.push(dir);
  return dir;
}

function cli(args, cwd) {
  return spawnSync(process.execPath, [bin, ...args], { cwd, encoding: "utf8" });
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

after(() => {
  for (const dir of sandboxes) {
    spawnSync("rm", ["-rf", dir]);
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
    for (const word of ["init", "doctor", "templates", "blank", "vue", "nuxt"]) {
      assert.match(result.stdout, new RegExp(word));
    }
  });

  it("列出模板与别名", () => {
    const result = cli(["templates"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /blank/);
    assert.match(result.stdout, /vue/);
    assert.match(result.stdout, /nuxt/);
    assert.match(result.stdout, /admin → vue/);
    assert.match(result.stdout, /（默认）/);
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
      "src/pages/HomePage.vue",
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

    const main = readFileSync(join(dir, "src/main.ts"), "utf8");
    assert.match(main, /createTagTagApp/);
    assert.doesNotMatch(main, /createApp\(/);
    assert.match(readFileSync(join(dir, "README.md"), "utf8"), /src\/routes\.ts/);

    const viteConfig = readFileSync(join(dir, "vite.config.ts"), "utf8");
    assert.match(viteConfig, /dedupe/);
    assert.match(viteConfig, /themeBoot/);
  });

  it("生成 vue 后台模板并提供侧栏与路由", () => {
    const cwd = sandbox();
    const result = cli(["init", "back-office", "-t", "vue", "--no-install", "--no-git"], cwd);
    assert.equal(result.status, 0, result.stderr);

    const dir = join(cwd, "back-office");
    for (const file of [
      "src/router.ts",
      "src/layouts/AdminLayout.vue",
      "src/pages/DashboardPage.vue",
      "src/pages/SettingsPage.vue",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }
    assert.match(readFileSync(join(dir, "src/router.ts"), "utf8"), /RouteRecordRaw/);
    assert.match(readFileSync(join(dir, "src/main.ts"), "utf8"), /createTagTagApp/);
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
      "app/pages/index.vue",
      "app/pages/settings.vue",
    ]) {
      assert.ok(existsSync(join(dir, file)), `缺少 ${file}`);
    }

    const config = readFileSync(join(dir, "nuxt.config.ts"), "utf8");
    assert.match(config, /@tagjs\/ui\/nuxt/);
    assert.match(config, /@pinia\/nuxt/);
    assert.match(config, /ssr: false/);

    const app = readFileSync(join(dir, "app/app.vue"), "utf8");
    assert.match(app, /zh_cn/);
    assert.match(app, /MessageProvider/);

    const styles = readFileSync(join(dir, "app/assets/main.css"), "utf8");
    assert.match(styles, /@import "@tagjs\/ui\/styles\.css"/);
    const layout = readFileSync(join(dir, "app/layouts/admin.vue"), "utf8");
    assert.doesNotMatch(layout, /from "@tagjs\/core"/);
    assert.match(readFileSync(join(dir, "README.md"), "utf8"), /自动导入/);

    const pkg = readJson(join(dir, "package.json"));
    for (const name of ["nuxt", "@pinia/nuxt", "@tagjs/core", "@tagjs/ui"]) {
      assert.ok(pkg.dependencies[name], `dependencies 缺少 ${name}`);
    }
    assert.ok(!existsSync(join(dir, "index.html")), "nuxt 模板不应生成 index.html");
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
    spawnSync("mkdir", ["-p", dir]);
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
});
