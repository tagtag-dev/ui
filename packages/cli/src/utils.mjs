/** 终端输出与进程工具：无第三方依赖，供 CLI 各命令复用。 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;

/** 与模板 `engines.node`、仓库根 `engines.node` 保持一致。 */
export const MIN_NODE = "22.22.3";

function paint(code, text) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

/**
 * 可注入的输出器：文本模式写 console，JSON 模式收集成数组。
 *
 * <p>doctor 的所有检查都通过它输出，避免为结构化结果去拦截 `console.log`。
 */
export function createPrinter(emit = (line) => console.log(line)) {
  return {
    ok: (message) => emit(`${paint("32", "✓")} ${message}`),
    info: (message) => emit(`${paint("36", "·")} ${message}`),
    warn: (message) => emit(`${paint("33", "!")} ${message}`),
    dim: (message) => emit(paint("2", message)),
    line: (message = "") => emit(message),
  };
}

export const { ok, info, warn, dim } = createPrinter();

/** 取出版本的前三段数字，忽略前缀（`v`）与预发布标识。 */
function versionParts(value) {
  return String(value)
    .replace(/^[^\d]*/, "")
    .split(/[.-]/)
    .slice(0, 3)
    .map((part) => Number(part) || 0);
}

export function compareVersion(left, right) {
  const a = versionParts(left);
  const b = versionParts(right);
  for (let index = 0; index < 3; index += 1) {
    if ((a[index] ?? 0) > (b[index] ?? 0)) return 1;
    if ((a[index] ?? 0) < (b[index] ?? 0)) return -1;
  }
  return 0;
}

function caretUpperBound(target) {
  const [major, minor, patch] = versionParts(target);
  if (major > 0) return `${major + 1}.0.0`;
  if (minor > 0) return `0.${minor + 1}.0`;
  return `0.0.${patch + 1}`;
}

function tildeUpperBound(target) {
  const [major, minor] = versionParts(target);
  return `${major}.${minor + 1}.0`;
}

function matchCondition(version, condition) {
  const matched = /^(>=|<=|>|<|=|\^|~)?\s*v?(\d+(?:\.\d+){0,2}(?:-[0-9A-Za-z.-]+)?)/.exec(
    condition,
  );
  if (!matched) return true;
  const operator = matched[1] ?? "=";
  const target = matched[2];
  const compared = compareVersion(version, target);
  switch (operator) {
    case ">=":
      return compared >= 0;
    case ">":
      return compared > 0;
    case "<=":
      return compared <= 0;
    case "<":
      return compared < 0;
    case "^":
      return compared >= 0 && compareVersion(version, caretUpperBound(target)) < 0;
    case "~":
      return compared >= 0 && compareVersion(version, tildeUpperBound(target)) < 0;
    default:
      return compared === 0;
  }
}

/**
 * 判断版本是否满足范围，支持 `>= 22.22.3`、`^1.2.3`、`~1.2` 与空格组合、`||`。
 *
 * <p>无法识别的条件视为通过，避免 package.json 里的非标准写法让 doctor 误报。
 */
export function satisfiesVersion(version, range) {
  // 空范围表示没有约束，不能当成“不满足”。
  if (!String(range).trim()) return true;
  return String(range)
    .split("||")
    .map((alternative) => alternative.trim())
    .filter(Boolean)
    .some((alternative) =>
      // `>= 22.22.3` 这类运算符与版本号之间有空格的写法也要能识别。
      alternative
        .replace(/(>=|<=|>|<|=|\^|~)\s+/g, "$1")
        .split(/\s+/)
        .every((condition) => matchCondition(version, condition)),
    );
}

export function checkNodeVersion(version = process.versions.node) {
  return satisfiesVersion(version, `>=${MIN_NODE}`);
}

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

const MANAGERS = ["pnpm", "npm", "yarn", "bun"];

/** 读取 package.json 的 packageManager 字段（corepack 写法：`pnpm@10.9.9+sha512...`）。 */
function declaredPackageManager(dir) {
  const file = join(dir, "package.json");
  if (!existsSync(file)) return undefined;
  try {
    const field = readJson(file).packageManager;
    const name = typeof field === "string" ? field.split("@")[0] : undefined;
    return MANAGERS.includes(name) ? name : undefined;
  } catch {
    // package.json 损坏时交给 doctor 报告，这里不阻塞包管理器探测。
    return undefined;
  }
}

/**
 * 优先看 npm_config_user_agent（经包管理器执行时），再逐级向上看 package.json 的
 * packageManager 字段与锁文件，最后探测可执行文件。
 *
 * <p>monorepo 只在仓库根放锁文件，子应用里也必须能识别出同一个包管理器。
 */
export function detectPackageManager(cwd = process.cwd()) {
  const agent = process.env.npm_config_user_agent ?? "";
  for (const name of MANAGERS) {
    if (agent.startsWith(name)) return name;
  }
  let current = resolve(cwd);
  for (;;) {
    const declared = declaredPackageManager(current);
    if (declared) return declared;
    for (const [file, name] of LOCKFILES) {
      if (existsSync(join(current, file))) return name;
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return hasCommand("pnpm") ? "pnpm" : "npm";
}

/** 无原型对象：避免 `--pm constructor` 之类命中 Object.prototype 上的成员。 */
function commandMap(entries) {
  return Object.assign(Object.create(null), entries);
}

export const INSTALL_COMMANDS = commandMap({
  pnpm: ["install"],
  npm: ["install"],
  yarn: [],
  bun: ["install"],
});

export const RUN_COMMANDS = commandMap({
  pnpm: (script) => ["pnpm", script],
  npm: (script) => ["npm", "run", script],
  yarn: (script) => ["yarn", script],
  bun: (script) => ["bun", "run", script],
});

export function isDirEmpty(dir) {
  return !existsSync(dir) || readdirSync(dir).length === 0;
}

/** npm 包名规则（简化版）：≤214 字符、小写、URL 安全，支持 `@scope/name`。 */
const PACKAGE_SEGMENT = /^[a-z0-9][a-z0-9._-]*$/;

/** Windows 保留设备名：即使带扩展名也无法创建（`con`、`con.txt` 都不行）。 */
const RESERVED_SEGMENT = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

/** 与依赖目录同名会覆盖/污染 node_modules，直接拒绝。 */
const BLOCKED_SEGMENT = new Set(["node_modules"]);

function segmentError(segment) {
  if (RESERVED_SEGMENT.test(segment)) {
    return `名称不能是 Windows 保留名：${segment}`;
  }
  if (BLOCKED_SEGMENT.has(segment.toLowerCase())) {
    return `名称不能是 ${segment}`;
  }
  // Windows 文件系统会静默丢弃结尾的点，生成目录与包名会不一致。
  if (segment.endsWith(".")) {
    return `名称不能以 . 结尾（Windows 会丢弃尾部的点）：${segment}`;
  }
  return undefined;
}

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
    return segmentError(scope.slice(1)) ?? segmentError(pkg);
  }

  if (name.includes("/") || name.includes("\\")) return "包名不能包含路径分隔符";
  if (!PACKAGE_SEGMENT.test(name)) return "包名只能使用小写字母、数字、-、_、.";
  return segmentError(name);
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
    const pkgName = toPackageName(basename(cwd));
    const reserved = segmentError(pkgName);
    if (reserved) return { error: `${reserved}（当前目录名不可用作包名）` };
    return { target: cwd, pkgName, cdPath: undefined };
  }

  if (raw.startsWith("@")) {
    const error = validatePackageName(raw);
    if (error) return { error };
    const pkgName = raw.split("/")[1];
    return { target: resolve(cwd, pkgName), pkgName: raw, cdPath: pkgName };
  }

  const segments = raw.split(/[\\/]+/).filter((segment) => segment && segment !== ".");
  if (segments.includes("..")) return { error: "不支持 .. 路径，请进入目标父目录后再执行" };
  const dirName = segments[segments.length - 1];
  if (!dirName) return { error: "缺少目录名" };
  const error = validatePackageName(dirName);
  if (error) return { error };
  for (const segment of segments) {
    if (!PACKAGE_SEGMENT.test(segment)) {
      return { error: `路径段不合法：${segment}（只能使用小写字母、数字、-、_、.）` };
    }
    const reserved = segmentError(segment);
    if (reserved) return { error: `${reserved}：${segment}` };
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

/**
 * 取已安装版本；未安装返回 undefined。
 *
 * <p>按 Node 的解析顺序逐级向上查找 node_modules，这样 workspace 子应用也能看到根目录
 * 提升的依赖；同时兼容 pnpm 的 peer 提升与 @tagjs 包下的嵌套副本。
 */
export function installedVersion(cwd, name) {
  const segments = name.split("/");
  const candidates = [];
  for (let current = resolve(cwd); ;) {
    for (const prefix of [
      ["node_modules"],
      ["node_modules", ".pnpm", "node_modules"],
      ["node_modules", "@tagjs", "core", "node_modules"],
      ["node_modules", "@tagjs", "ui", "node_modules"],
    ]) {
      candidates.push(join(current, ...prefix, ...segments, "package.json"));
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    try {
      const version = readJson(file).version;
      if (version) return version;
    } catch {
      // 损坏的 package.json 视为未安装，继续尝试下一处。
    }
  }
  return undefined;
}

/**
 * 读取 pnpm-workspace.yaml 的 packages 条目。
 *
 * <p>单包项目也会写 `packages: []`（pnpm 9/10 要求字段存在），所以只有非空列表才算 workspace 根目录。
 */
export function readWorkspacePackages(file) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return [];
  }
  const match = /^packages:[ \t]*(.*)$/m.exec(text);
  if (!match) return [];
  // 行尾注释不算条目：`packages: [] # 单包` 仍然是空列表。
  const inline = match[1].replace(/(?:^|\s)#.*$/u, "").trim();
  if (inline) {
    // 兼容 flow 写法：`packages: []`、`packages: [ ]`、`packages: ["apps/*", "packages/*"]`。
    const flow = /^\[(.*)\]$/u.exec(inline);
    if (flow) {
      return flow[1]
        .split(",")
        .map((entry) => entry.trim().replace(/^['"]|['"]$/gu, ""))
        .filter(Boolean);
    }
    return [inline];
  }
  const entries = [];
  for (const line of text.slice(match.index + match[0].length).split("\n")) {
    if (/^\s*-\s*\S/.test(line)) entries.push(line.trim());
    else if (/^[A-Za-z#]/.test(line)) break;
  }
  return entries;
}

/** 从 dir 向上查找真正的 workspace 根（packages 非空）；没有则返回 undefined。 */
export function findWorkspaceRoot(dir) {
  let current = resolve(dir);
  for (;;) {
    const file = join(current, "pnpm-workspace.yaml");
    if (existsSync(file) && readWorkspacePackages(file).length > 0) return current;
    const parent = dirname(current);
    if (parent === current) return undefined;
    current = parent;
  }
}
