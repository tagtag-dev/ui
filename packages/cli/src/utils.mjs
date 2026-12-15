/** 终端输出与进程工具：无第三方依赖，供 CLI 各命令复用。 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;

function paint(code, text) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export const ok = (message) => console.log(`${paint("32", "✓")} ${message}`);
export const info = (message) => console.log(`${paint("36", "·")} ${message}`);
export const warn = (message) => console.log(`${paint("33", "!")} ${message}`);
export const dim = (message) => console.log(paint("2", message));

export function fail(message, code = 1) {
  console.error(`${paint("31", "✗")} ${message}`);
  process.exit(code);
}

export function hasCommand(command) {
  const probe = spawnSync(command, ["--version"], {
    stdio: "ignore",
    shell: process.platform === "win32",
  });
  return probe.status === 0;
}

export function commandVersion(command) {
  const probe = spawnSync(command, ["--version"], {
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  return probe.status === 0 ? probe.stdout.trim().split("\n")[0] : undefined;
}

export function run(command, args, options = {}) {
  return spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...options,
  });
}

export function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

const LOCKFILES = [
  ["pnpm-lock.yaml", "pnpm"],
  ["package-lock.json", "npm"],
  ["yarn.lock", "yarn"],
  ["bun.lockb", "bun"],
  ["bun.lock", "bun"],
];

/** 优先看 npm_config_user_agent（经包管理器执行时），再看锁文件，最后探测可执行文件。 */
export function detectPackageManager(cwd = process.cwd()) {
  const agent = process.env.npm_config_user_agent ?? "";
  for (const name of ["pnpm", "yarn", "bun", "npm"]) {
    if (agent.startsWith(name)) return name;
  }
  for (const [file, name] of LOCKFILES) {
    if (existsSync(join(cwd, file))) return name;
  }
  return hasCommand("pnpm") ? "pnpm" : "npm";
}

export const INSTALL_COMMANDS = {
  pnpm: ["install"],
  npm: ["install"],
  yarn: [],
  bun: ["install"],
};

export const RUN_COMMANDS = {
  pnpm: (script) => ["pnpm", script],
  npm: (script) => ["npm", "run", script],
  yarn: (script) => ["yarn", script],
  bun: (script) => ["bun", "run", script],
};

export function isDirEmpty(dir) {
  return !existsSync(dir) || readdirSync(dir).length === 0;
}

/** npm 包名规则（简化版）：≤214 字符、小写、URL 安全、不以 . 或 _ 开头。 */
export function validateName(name) {
  if (!name) return "缺少项目名";
  if (name.length > 214) return "项目名过长（上限 214 字符）";
  if (name.startsWith(".") || name.startsWith("_")) return "项目名不能以 . 或 _ 开头";
  if (name !== name.toLowerCase()) return "项目名只能使用小写字母";
  if (/[^a-z0-9._-]/.test(name)) return "项目名只能包含 a-z、0-9、-、_、.";
  return undefined;
}

export function toPackageName(dirName) {
  return (
    dirName
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[-._]+|[-._]+$/g, "") || "tagtag-app"
  );
}

export function pascalCase(value) {
  return value
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** 生成项目登记在父级 git 仓库里时不再 `git init`，避免嵌套仓库。 */
export function isInsideGitRepo(dir) {
  const probe = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], {
    cwd: dir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  return probe.status === 0 && probe.stdout.trim() === "true";
}

/** 取已安装版本；未安装返回 undefined。 */
export function installedVersion(cwd, name) {
  const file = join(cwd, "node_modules", ...name.split("/"), "package.json");
  if (!existsSync(file)) return undefined;
  try {
    return readJson(file).version;
  } catch {
    return undefined;
  }
}
