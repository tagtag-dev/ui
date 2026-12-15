#!/usr/bin/env node
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { doctor } from "../src/doctor.mjs";
import {
  TEMPLATES,
  TEMPLATE_ALIASES,
  TEMPLATE_NAMES,
  pnpmWorkspaceYaml,
  resolveTemplate,
} from "../src/templates.mjs";
import {
  INSTALL_COMMANDS,
  MIN_NODE,
  RUN_COMMANDS,
  checkNodeVersion,
  detectPackageManager,
  dim,
  fail,
  findWorkspaceRoot,
  hasCommand,
  hasGitIdentity,
  info,
  isDirEmpty,
  isInsideGitRepo,
  ok,
  readJson,
  resolveProjectTarget,
  run,
  warn,
} from "../src/utils.mjs";

const pkg = readJson(fileURLToPath(new URL("../package.json", import.meta.url)));
const VERSION = pkg.version;

const help = `TagTag CLI v${VERSION}

用法:
  tagtag init <name|path> [选项] 创建新项目
  tagtag doctor [path] [--json] 检查环境与项目（默认当前目录）
  tagtag templates             查看可用模板
  tagtag --version, -v         查看版本
  tagtag --help, -h            查看帮助

选项:
  -t, --template <name>        模板：${TEMPLATE_NAMES.join(" | ")}（默认 blank）
      --pm <name>              包管理器：pnpm | npm | yarn | bun（默认自动检测）
      --no-install             只生成文件，不安装依赖
      --no-git                 不初始化 git 仓库
      --force                  目标目录非空时仍然生成
      --json                   doctor 以 JSON 输出（便于 CI 解析）

示例:
  tagtag init my-app
  tagtag init apps/admin -t vue
  tagtag init my-console -t vue-full    完整实例（同 apps/admin）
  tagtag init my-nuxt -t nuxt-full      完整实例（同 apps/nuxt）
  tagtag init @acme/portal -t nuxt
  tagtag init . --force

不带 -t 时在终端里交互选择模板；非交互环境（CI、管道）默认 blank。`;

/** 交互式模板选择：文案来自模板自身的 prompt 字段，新增模板无需在这里同步。 */
const PROMPT_TEMPLATES = TEMPLATE_NAMES.map((name) => [name, TEMPLATES[name].prompt]);

async function chooseTemplate() {
  // 非交互环境（CI / 管道 / 测试）保持原有默认值，避免命令阻塞。
  if (!process.stdin.isTTY) return "blank";

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log("\n请选择模板（直接回车 = 1 空白）：");
    PROMPT_TEMPLATES.forEach(([key, label], index) =>
      console.log(`  ${index + 1}) ${label} [${key}]`),
    );
    for (;;) {
      let answer;
      try {
        answer = (await rl.question("> ")).trim();
      } catch (error) {
        // Ctrl+D / 关闭 stdin 时会抛 AbortError，给出可操作的提示而不是堆栈。
        if (error instanceof Error && error.name === "AbortError") {
          fail("已取消选择；可用 -t blank 等参数跳过交互");
        }
        throw error;
      }
      if (!answer) return "blank";

      const index = Number(answer);
      if (Number.isInteger(index) && index >= 1 && index <= PROMPT_TEMPLATES.length) {
        return PROMPT_TEMPLATES[index - 1][0];
      }
      const named = PROMPT_TEMPLATES.find(([key]) => key === answer);
      if (named) return named[0];
      // 输错时重新提示，而不是直接退出丢掉整个 init。
      warn(`无效选择：${answer}，请输入 1-${PROMPT_TEMPLATES.length} 或模板名`);
    }
  } finally {
    rl.close();
  }
}

function installDependencies(pm, target) {
  const args = INSTALL_COMMANDS[pm] ?? ["install"];
  info(`使用 ${pm} 安装依赖（可能需要几分钟）`);
  const result = run(pm, args, { cwd: target });
  if (result.status === 0) {
    ok("依赖安装完成");
    return true;
  }
  // ENOENT 等启动失败没有退出码，直接把底层原因告诉用户。
  if (result.error) warn(`依赖安装失败：${result.error.message}`);
  else warn(`依赖安装失败（${pm} 退出码 ${result.status ?? "unknown"}）`);
  return false;
}

function initGit(target) {
  if (isInsideGitRepo(target)) {
    dim("已在 git 仓库内，跳过 git init");
    return;
  }
  if (!hasCommand("git")) {
    dim("未检测到 git，跳过仓库初始化");
    return;
  }
  // git 在 Windows 上是 .exe，不需要 shell；走 shell 后参数只会以空格拼接，
  // 提交信息会被拆成多个参数导致 git commit 失败。
  const quiet = { cwd: target, stdio: "ignore", shell: false };
  const initialized =
    run("git", ["init", "-q", "-b", "main"], quiet).status === 0 ||
    run("git", ["init", "-q"], quiet).status === 0;
  if (!initialized) {
    warn("git init 失败，已跳过");
    return;
  }
  run("git", ["add", "-A"], quiet);
  if (!hasGitIdentity(target)) {
    ok("已初始化 git 仓库（未配置 user.name/user.email，跳过首次提交）");
    return;
  }
  const commit = run(
    "git",
    ["commit", "-q", "-m", "chore: initialize project with @tagjs/cli"],
    quiet,
  );
  ok(commit.status === 0 ? "已初始化 git 仓库并提交" : "已初始化 git 仓库（首次提交未完成）");
}

function renderFiles(name, template, target, pm) {
  const factory = TEMPLATES[template];
  const files = factory.files(name, pm);
  for (const [relative, content] of Object.entries(files)) {
    const filePath = join(target, relative);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content, "utf8");
  }
  return Object.keys(files);
}

function printNextSteps(cdPath, pm, needInstall) {
  const dev = RUN_COMMANDS[pm]("dev").join(" ");
  const install = [pm, ...(INSTALL_COMMANDS[pm] ?? ["install"])].join(" ");
  console.log("\n下一步：");
  if (cdPath) console.log(`  cd ${cdPath}`);
  if (needInstall) console.log(`  ${install}`);
  console.log(`  ${dev}`);
  console.log("");
}

function printFiles(paths) {
  const sorted = paths.toSorted();
  const limit = 20;
  for (const relative of sorted.slice(0, limit)) dim(`  ${relative}`);
  if (sorted.length > limit) dim(`  … 另有 ${sorted.length - limit} 个文件`);
}

async function commandInit(positionals, options) {
  const [name, ...extra] = positionals;
  if (!name) fail(`请提供项目名，例如：tagtag init my-admin\n\n${help}`);
  // 多写的参数通常是路径被空格拆开，静默忽略会生成到错误目录。
  if (extra.length) fail(`多余的参数：${extra.join(" ")}\n\n${help}`);

  const resolved = resolveProjectTarget(name, process.cwd());
  if (resolved.error) {
    // 校验信息本身已带出错的名称时不再重复拼接。
    const trimmed = name.trim();
    fail(resolved.error.includes(trimmed) ? resolved.error : `${resolved.error}：${name}`);
  }
  const { target, pkgName, cdPath } = resolved;

  const requested = options.template ?? (await chooseTemplate());
  const template = resolveTemplate(requested);
  if (!template) {
    fail(`未知模板：${requested}（可选：${TEMPLATE_NAMES.join("、")}）`);
  }

  const pm = options.pm ?? detectPackageManager();
  if (!Object.hasOwn(INSTALL_COMMANDS, pm)) {
    fail(`不支持的包管理器：${pm}（可选：pnpm、npm、yarn、bun）`);
  }
  if (!hasCommand(pm)) {
    // 文件仍然能生成，只是后续安装会失败；提前提示比等 install 报错更清楚。
    warn(`未检测到可用的 ${pm}，安装依赖前请先安装它（或改用 --pm pnpm）`);
  }

  if (existsSync(target) && !statSync(target).isDirectory()) {
    fail(`目标已存在且不是目录：${target}`);
  }
  if (!isDirEmpty(target) && !options.force) {
    fail(`目录非空：${target}\n如需覆盖已有文件，追加 --force`);
  }

  info(`创建 ${TEMPLATES[template].description} 项目 ${pkgName}`);
  info(`目标目录 ${target}`);

  let written;
  try {
    written = renderFiles(pkgName, template, target, pm);
    if (pm === "pnpm") {
      const workspaceFile = join(target, "pnpm-workspace.yaml");
      const workspaceRoot = findWorkspaceRoot(target);
      if (existsSync(workspaceFile)) {
        // 已有配置属于用户，--force 只覆盖模板生成的文件。
        dim("保留已有的 pnpm-workspace.yaml（--force 不覆盖工作区配置）");
      } else if (workspaceRoot) {
        // 已有 workspace 时根配置就是唯一的，子包里再写一份会被 pnpm 忽略并污染目录。
        dim(`已在 workspace（${workspaceRoot}）内，跳过 pnpm-workspace.yaml`);
      } else {
        writeFileSync(workspaceFile, pnpmWorkspaceYaml(), "utf8");
        written.push("pnpm-workspace.yaml");
      }
    }
  } catch (error) {
    // 权限不足、父级是文件等写入失败不应抛堆栈，给出路径即可。
    fail(`无法写入 ${target}：${error.message}`);
  }
  ok(`已生成 ${written.length} 个文件`);
  printFiles(written);

  let installed = false;
  if (options.install) {
    installed = installDependencies(pm, target);
  } else {
    dim("已跳过依赖安装（--no-install）");
  }

  if (options.git) initGit(target);

  if (installed) {
    ok(`项目已就绪：${pkgName}@${template}`);
  } else if (!options.install) {
    info("依赖尚未安装，按下面的命令安装后再启动");
  }
  // 主动 --no-install 不算失败；安装命令仍出现在下一步提示里。
  printNextSteps(cdPath, pm, !installed);
  if (options.install && !installed) process.exitCode = 1;
}

function commandTemplates() {
  const width = Math.max(...TEMPLATE_NAMES.map((name) => name.length));
  const groups = [
    ["lite", "轻量骨架"],
    ["full", "完整实例（与 apps/admin、apps/nuxt 一致，源码可直接改）"],
  ];
  for (const [kind, title] of groups) {
    console.log(`\n${title}：`);
    for (const name of TEMPLATE_NAMES) {
      const template = TEMPLATES[name];
      if (template.kind !== kind) continue;
      const suffix = name === "blank" ? "（默认）" : "";
      console.log(`  ${name.padEnd(width)} ${template.description}${suffix}`);
    }
  }
  const aliases = Object.entries(TEMPLATE_ALIASES)
    .map(([alias, target]) => `${alias} → ${target}`)
    .join("，");
  console.log(`\n别名：${aliases}`);
  console.log("\n用法：tagtag init my-app -t <模板名>（不带 -t 时在终端里交互选择）\n");
}

let parsed;
try {
  parsed = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      template: { type: "string", short: "t" },
      pm: { type: "string" },
      force: { type: "boolean" },
      json: { type: "boolean" },
      "no-install": { type: "boolean" },
      "no-git": { type: "boolean" },
    },
  });
} catch (error) {
  fail(`${error.message}\n\n${help}`);
}

const { values, positionals } = parsed;
const [command, ...rest] = positionals;

if (values.version) {
  console.log(VERSION);
  process.exit(0);
}
if (values.help) {
  console.log(help);
  process.exit(0);
}
if (!checkNodeVersion()) {
  fail(`需要 Node ${MIN_NODE} 或更高版本，当前 ${process.versions.node}`);
}

const options = {
  template: values.template,
  pm: values.pm,
  force: Boolean(values.force),
  install: !values["no-install"],
  git: !values["no-git"],
};

switch (command) {
  case "init":
  case "create":
    await commandInit(rest, options);
    break;
  case "doctor": {
    if (rest.length > 1) fail(`doctor 只接受一个目录参数，收到：${rest.join(" ")}`);
    const target = rest[0] ? resolve(process.cwd(), rest[0]) : process.cwd();
    if (!existsSync(target)) fail(`目录不存在：${target}`);
    if (!statSync(target).isDirectory()) fail(`不是目录：${target}`);
    process.exitCode = doctor(target, { json: Boolean(values.json) });
    break;
  }
  case "templates":
  case "template":
    commandTemplates();
    break;
  case "-v":
  case "--version":
  case "version":
    console.log(VERSION);
    break;
  case undefined:
  case "-h":
  case "--help":
  case "help":
    console.log(help);
    break;
  default:
    fail(`未知命令：${command}\n\n${help}`);
}
