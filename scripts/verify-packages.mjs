#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const targets = ["ui", "core", "pro", "cli"];
const requiredFields = [
  "name",
  "version",
  "description",
  "license",
  "author",
  "homepage",
  "repository",
  "bugs",
  "keywords",
  "publishConfig",
];

function run(command, args, options) {
  return execFileSync(command, args, { encoding: "utf8", ...options });
}

function fail(message) {
  console.error(`  \u2716 ${message}`);
  process.exitCode = 1;
  return false;
}

function pass(message) {
  console.log(`  \u2714 ${message}`);
  return true;
}

for (const target of targets) {
  const dir = join(root, "packages", target);
  const source = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  if (source.private) {
    console.log(`\n${source.name}: private，跳过发布校验`);
    continue;
  }

  console.log(`\n${source.name}@${source.version}`);
  const out = mkdtempSync(join(tmpdir(), `tagtag-${target}-`));
  let valid = true;
  try {
    run("pnpm", ["pack", "--pack-destination", out], { cwd: dir });
    const tarballName = readdirSync(out).find((file) => file.endsWith(".tgz"));
    if (!tarballName) {
      valid = fail("未生成 tarball");
      continue;
    }
    const tarball = join(out, tarballName);
    const published = JSON.parse(run("tar", ["-xOf", tarball, "package/package.json"]));
    const entries = run("tar", ["-tzf", tarball]).split("\n");

    for (const field of requiredFields) {
      const value = published[field];
      if (value === undefined || value === null || value === "") {
        valid = fail(`缺少字段 ${field}`);
      } else if (typeof value === "object" && Object.keys(value).length === 0) {
        valid = fail(`字段 ${field} 为空对象`);
      }
    }
    if (published.publishConfig?.access !== "public") {
      valid = fail("publishConfig.access 必须为 public");
    }
    if (!published.repository?.directory) {
      valid = fail("repository.directory 缺失");
    }

    const serialized = JSON.stringify(published);
    for (const protocol of ["workspace:", "catalog:"]) {
      if (serialized.includes(protocol)) {
        valid = fail(`发布清单仍含 ${protocol} 协议`);
      }
    }

    for (const [name, range] of Object.entries(published.peerDependencies ?? {})) {
      if (name.startsWith("@tagjs/") && !/^[\^~]/.test(range)) {
        valid = fail(`peer ${name} 未使用范围版本：${range}`);
      }
    }
    if (source.name === "@tagjs/ui" && published.peerDependencies?.["@nuxt/ui"] === undefined) {
      valid = fail("@nuxt/ui 未声明为 peerDependency");
    }

    if (source.name === "@tagjs/cli") {
      if (!published.dependencies?.giget) {
        valid = fail("缺少 giget 依赖（tagtag example 拉取完整示例需要）");
      }
      if (!entries.includes("package/bin/tagtag.mjs")) {
        valid = fail("缺少 bin/tagtag.mjs 入口");
      }
      for (const tpl of ["vue-lite", "nuxt-lite"]) {
        if (!entries.some((entry) => entry.startsWith(`package/templates/${tpl}/`))) {
          valid = fail(`缺少轻量模板 templates/${tpl}/`);
        }
      }
      if (
        entries.some((entry) => /^package\/(templates\/(vue|nuxt)-full|examples)(\/|$)/.test(entry))
      ) {
        valid = fail("CLI 包不应包含 examples/ 或旧 vue-full / nuxt-full 模板");
      }
    }

    if (published.types) {
      if (!entries.includes("package/dist/index.js")) {
        valid = fail("缺少 dist/index.js");
      }
    }

    try {
      run("pnpm", ["exec", "publint"], { cwd: dir, stdio: "pipe" });
      pass("publint");
    } catch (error) {
      valid = fail(`publint 失败\n${error.stdout ?? ""}${error.stderr ?? ""}`);
    }

    if (published.types) {
      try {
        run(
          "pnpm",
          [
            "exec",
            "attw",
            tarball,
            "--profile",
            "esm-only",
            "--format",
            "table",
            "--exclude-entrypoints",
            "./styles.css",
            "./tokens.css",
          ],
          { cwd: root, stdio: "pipe" },
        );
        pass("arethetypeswrong");
      } catch (error) {
        valid = fail(`arethetypeswrong 失败\n${error.stdout ?? ""}${error.stderr ?? ""}`);
      }
    }

    if (valid) pass("tarball 校验通过");
  } catch (error) {
    valid = fail(error.message);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

if (process.exitCode) {
  console.error("\n发布产物校验失败");
} else {
  console.log("\n全部发布产物校验通过");
}
