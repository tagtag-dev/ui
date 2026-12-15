/** 终端输出与进程工具：无第三方依赖，供 CLI 各命令复用。 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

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

/** npm 包名规则（简化版）：≤214 字符、小写、URL 安全，支持 `@scope/name`。 */
const PACKAGE_SEGMENT = /^[a-z0-9][a-z0-9._-]*$/;

export function validatePackageName(name) {
  if (!name) return "缺少项目名";
  if (name.length > 214) return "项目名过长（上限 214 字符）";

  if (name.startsWith("@")) {
    const parts = name.split("/");
    if (parts.length !== 2) return "包名格式错误（应为 @scope/name）";
    const [scope, pkg] = parts;
    if (!/^@[a-z0-9][a-z0-9._-]*$/.test(scope)) {
      return "scope 只能使用小写字母、数字、-、_、.";
    }
    if (!PACKAGE_SEGMENT.test(pkg)) return "包名只能使用小写字母、数字、-、_、.";
    return undefined;
  }

  if (name.includes("/") || name.includes("\\")) return "包名不能包含路径分隔符";
  if (!PACKAGE_SEGMENT.test(name)) return "包名只能使用小写字母、数字、-、_、.";
  return undefined;
}

/** 兼容旧调用点：单段包名校验。 */
export function validateName(name) {
  return validatePackageName(name);
}

export function toPackageName(dirName) {
  return (
    dirName
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[-._]+|[-._]+$/g, "") || "tagtag-app"
  );
}

/**
 * 解析 `init` 的路径参数。
 *
 * <p>支持三种写法：`my-app`（新建目录）、`apps/admin`（多级路径，包名取末段）、
 * `@scope/admin`（scoped 包名，目录取 name 段）、`.`（当前目录）。
 */
export function resolveProjectTarget(input, cwd) {
  const raw = input.trim().replace(/[\\/]+$/, "");
  if (!raw) return { error: "缺少项目名" };
  if (/^([/\\]|[a-zA-Z]:)/.test(raw)) return { error: "请使用相对路径，例如 my-app 或 apps/admin" };

  if (raw === ".") {
    return { target: cwd, pkgName: toPackageName(basename(cwd)), cdPath: undefined };
  }

  if (raw.startsWith("@")) {
    const error = validatePackageName(raw);
    if (error) return { error };
    const pkgName = raw.split("/")[1];
    return { target: resolve(cwd, pkgName), pkgName: raw, cdPath: pkgName };
  }

  const segments = raw.split(/[\\/]+/).filter(Boolean);
  if (segments.includes("..")) return { error: "不支持 .. 路径，请进入目标父目录后再执行" };
  if (segments.length > 1 && segments[0] === ".") segments.shift();
  const dirName = segments[segments.length - 1];
  if (!dirName || dirName === ".") return { error: "缺少目录名" };
  const error = validatePackageName(dirName);
  if (error) return { error };
  for (const segment of segments) {
    if (segment === ".") continue;
    if (!PACKAGE_SEGMENT.test(segment)) {
      return { error: `路径段不合法：${segment}（只能使用小写字母、数字、-、_、.）` };
    }
  }

  return { target: resolve(cwd, ...segments), pkgName: dirName, cdPath: segments.join("/") };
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

/** 未配置 user.name/user.email 时 `git commit` 会失败，提前判断以便给出提示。 */
export function hasGitIdentity(dir) {
  return ["user.name", "user.email"].every((key) => {
    const probe = spawnSync("git", ["config", key], {
      cwd: dir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return probe.status === 0 && probe.stdout.trim() !== "";
  });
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
