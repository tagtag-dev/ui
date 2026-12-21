#!/usr/bin/env node
/**
 * 用仓库内已安装的依赖构建 examples/vue 与 examples/nuxt，验证生成的示例可独立构建。
 *
 * <p>示例按发布版本声明依赖，仓库根目录不会安装它们；这里把 apps/admin、apps/nuxt
 * 的 node_modules 临时链接到示例目录（不联网），构建结束后清理链接与产物。
 */
import { spawnSync } from "node:child_process";
import { existsSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");

const binPath = (dir, name) =>
  join(dir, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);

const nuxtBin = join(
  repoRoot,
  "apps",
  "nuxt",
  "node_modules",
  ".bin",
  process.platform === "win32" ? "nuxt.cmd" : "nuxt",
);

const targets = [
  {
    name: "vue",
    dir: join(repoRoot, "examples", "vue"),
    deps: join(repoRoot, "apps", "admin", "node_modules"),
    artifacts: ["dist", ".vite", "auto-imports.d.ts", "components.d.ts"],
    commands: [{ command: binPath(repoRoot, "vp"), args: ["build"] }],
  },
  {
    name: "nuxt",
    dir: join(repoRoot, "examples", "nuxt"),
    deps: join(repoRoot, "apps", "nuxt", "node_modules"),
    artifacts: [".nuxt", ".output", ".nitro", ".vite", "dist"],
    commands: [
      { command: nuxtBin, args: ["prepare"] },
      { command: nuxtBin, args: ["generate"] },
    ],
  },
];

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function cleanup(target, createdLink) {
  const link = join(target.dir, "node_modules");
  if (createdLink) rmSync(link, { force: true });
  for (const artifact of target.artifacts) {
    rmSync(join(target.dir, artifact), { recursive: true, force: true });
  }
}

let failed = false;
for (const target of targets) {
  if (!existsSync(target.dir)) {
    console.error(`缺少示例目录：${target.dir}，请先运行 pnpm gen:examples`);
    failed = true;
    continue;
  }
  if (!existsSync(target.deps)) {
    console.error(`缺少依赖目录：${target.deps}，请先在仓库根目录执行 pnpm install`);
    failed = true;
    continue;
  }

  const link = join(target.dir, "node_modules");
  let createdLink = false;
  if (!existsSync(link)) {
    symlinkSync(target.deps, link, process.platform === "win32" ? "junction" : "dir");
    createdLink = true;
  }

  console.log(`\n▶ 构建 examples/${target.name}`);
  let buildFailed = false;
  try {
    for (const { command, args } of target.commands) {
      const status = run(command, args, target.dir);
      if (status !== 0) {
        console.error(`✗ examples/${target.name} 构建失败：${command} ${args.join(" ")}`);
        buildFailed = true;
        failed = true;
        break;
      }
    }
    if (!buildFailed) console.log(`✓ examples/${target.name}`);
  } catch (error) {
    console.error(`✗ examples/${target.name} 构建异常：${error.message}`);
    failed = true;
  } finally {
    cleanup(target, createdLink);
  }
}

process.exit(failed ? 1 : 0);
