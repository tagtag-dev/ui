#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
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
  RUN_COMMANDS,
  detectPackageManager,
  dim,
  fail,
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
  tagtag init @acme/portal -t nuxt
  tagtag init . --force`;

function installDependencies(pm, target) {
  const args = INSTALL_COMMANDS[pm] ?? ["install"];
  info(`使用 ${pm} 安装依赖（可能需要几分钟）`);
  const result = run(pm, args, { cwd: target });
  if (result.status === 0) {
    ok("依赖安装完成");
    return true;
  }
  warn(`依赖安装失败（${pm} 退出码 ${result.status ?? "unknown"}）`);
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
  const quiet = { cwd: target, stdio: "ignore" };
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
  const commit = run("git", ["commit", "-q", "-m", "chore: 由 @tagjs/cli 初始化"], quiet);
  ok(commit.status === 0 ? "已初始化 git 仓库并提交" : "已初始化 git 仓库（首次提交未完成）");
}

function renderFiles(name, template, target, pm) {
  const factory = TEMPLATES[template];
  const files = factory.files(name, VERSION, pm);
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
  for (const relative of paths.toSorted()) dim(`  ${relative}`);
}

function commandInit(positionals, options) {
  const name = positionals[0];
  if (!name) fail(`请提供项目名，例如：tagtag init my-admin\n\n${help}`);

  const resolved = resolveProjectTarget(name, process.cwd());
  if (resolved.error) fail(`${resolved.error}：${name}`);
  const { target, pkgName, cdPath } = resolved;

  const requested = options.template ?? "blank";
  const template = resolveTemplate(requested);
  if (!template) {
    fail(`未知模板：${requested}（可选：${TEMPLATE_NAMES.join("、")}）`);
  }

  const pm = options.pm ?? detectPackageManager();
  if (!INSTALL_COMMANDS[pm]) fail(`不支持的包管理器：${pm}（可选：pnpm、npm、yarn、bun）`);

  if (!isDirEmpty(target) && !options.force) {
    fail(`目录非空：${target}\n如需覆盖已有文件，追加 --force`);
  }

  info(`创建 ${TEMPLATES[template].description} 项目 ${pkgName}`);
  info(`目标目录 ${target}`);

  const written = renderFiles(pkgName, template, target, pm);
  if (pm === "pnpm") {
    writeFileSync(join(target, "pnpm-workspace.yaml"), pnpmWorkspaceYaml(), "utf8");
  }
  ok(`已生成 ${written.length} 个文件`);
  printFiles(written);

  let installed = true;
  if (options.install) {
    installed = installDependencies(pm, target);
  } else {
    dim("已跳过依赖安装（--no-install）");
  }

  if (options.git) initGit(target);

  if (installed) ok(`项目已就绪：${pkgName}@${template}`);
  printNextSteps(cdPath, pm, !installed);
  if (!installed) process.exitCode = 1;
}

function commandTemplates() {
  for (const name of TEMPLATE_NAMES) {
    const suffix = name === "blank" ? "（默认）" : "";
    console.log(`  ${name.padEnd(8)} ${TEMPLATES[name].description}${suffix}`);
  }
  const aliases = Object.entries(TEMPLATE_ALIASES)
    .map(([alias, target]) => `${alias} → ${target}`)
    .join("，");
  console.log(`\n别名：${aliases}`);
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
    commandInit(rest, options);
    break;
  case "doctor": {
    const target = rest[0] ? resolve(process.cwd(), rest[0]) : process.cwd();
    if (!existsSync(target)) fail(`目录不存在：${target}`);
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
