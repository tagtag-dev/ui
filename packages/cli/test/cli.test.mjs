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
    for (const word of ["init", "doctor", "templates", "doctor", "minimal", "admin"]) {
      assert.match(result.stdout, new RegExp(word));
    }
  });

  it("列出模板", () => {
    const result = cli(["templates"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /minimal/);
    assert.match(result.stdout, /admin/);
  });

  it("未知命令返回非零退出码", () => {
    const result = cli(["nope"]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /未知命令/);
  });
});

describe("init", () => {
  it("生成 minimal 模板并写入关键依赖", () => {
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
      "src/App.vue",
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

    assert.match(readFileSync(join(dir, "vite.config.ts"), "utf8"), /dedupe/);
  });

  it("生成 admin 模板并提供侧栏与路由", () => {
    const cwd = sandbox();
    const result = cli(["init", "back-office", "-t", "admin", "--no-install", "--no-git"], cwd);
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
    assert.match(readFileSync(join(dir, "src/router.ts"), "utf8"), /createTagTagRouter/);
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
});
