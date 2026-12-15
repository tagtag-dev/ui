/** `tagtag doctor`：检查运行环境与当前项目的关键依赖。 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  commandVersion,
  detectPackageManager,
  dim,
  hasCommand,
  info,
  installedVersion,
  ok,
  readJson,
  warn,
} from "./utils.mjs";

const MIN_NODE = "22.22.3";

const REQUIRED = [
  ["@tagjs/core", "运行时（框架状态与路由）"],
  ["@tagjs/ui", "运行时（组件与样式）"],
  ["vue", "运行时"],
  ["vue-router", "运行时"],
  ["pinia", "运行时"],
  ["ofetch", "@tagjs/core 的 peer 依赖"],
  ["@nuxt/ui", "@tagjs/ui 的 peer 依赖"],
  ["tailwindcss", "样式管线"],
];

const REQUIRED_DEV = [["vite-plus", "开发与构建命令 vp"]];

const NUXT_REQUIRED = [
  ["@tagjs/core", "运行时（框架状态与路由）"],
  ["@tagjs/ui", "运行时（组件与样式）"],
  ["vue", "运行时"],
  ["vue-router", "运行时"],
  ["pinia", "运行时"],
  ["@nuxt/ui", "@tagjs/ui 的 peer 依赖"],
  ["tailwindcss", "样式管线"],
  ["nuxt", "Nuxt 运行时"],
  ["@pinia/nuxt", "Pinia 的 Nuxt 集成"],
];

function parseVersion(value) {
  return value
    .replace(/^[^\d]*/, "")
    .split(/[.-]/)
    .slice(0, 3)
    .map((part) => Number(part) || 0);
}

function compareVersion(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  for (let index = 0; index < 3; index += 1) {
    if ((a[index] ?? 0) > (b[index] ?? 0)) return 1;
    if ((a[index] ?? 0) < (b[index] ?? 0)) return -1;
  }
  return 0;
}

function checkNode() {
  const current = process.versions.node;
  if (compareVersion(current, MIN_NODE) >= 0) {
    ok(`Node ${current}`);
    return [];
  }
  warn(`Node ${current} 低于要求的 ${MIN_NODE}`);
  return [`Node 版本过低，请升级到 ${MIN_NODE} 以上`];
}

function checkPackageManager() {
  const detected = detectPackageManager();
  const version = commandVersion(detected);
  if (version) {
    ok(`${detected} ${version}`);
    return [];
  }
  warn(`未检测到 ${detected}，请安装后重试（pnpm 推荐：corepack enable）`);
  return [`${detected} 不可用`];
}

function checkConfig(cwd) {
  const problems = [];
  const nuxtConfig = ["nuxt.config.ts", "nuxt.config.js", "nuxt.config.mjs"].find((file) =>
    existsSync(join(cwd, file)),
  );
  const viteConfig = ["vite.config.ts", "vite.config.js", "vite.config.mts"].find((file) =>
    existsSync(join(cwd, file)),
  );

  if (nuxtConfig) {
    const source = readFileSync(join(cwd, nuxtConfig), "utf8");
    if (source.includes("@tagjs/ui/nuxt")) {
      ok(`${nuxtConfig} 已启用 @tagjs/ui/nuxt`);
    } else {
      warn(`${nuxtConfig} 的 modules 未包含 @tagjs/ui/nuxt`);
    }
    if (!source.includes("@pinia/nuxt")) {
      warn(`${nuxtConfig} 未启用 @pinia/nuxt（主题与标签 Store 依赖 Pinia）`);
    }
  } else if (!viteConfig) {
    warn("未找到 vite.config.* 或 nuxt.config.*");
    problems.push("缺少构建配置");
  } else {
    const source = readFileSync(join(cwd, viteConfig), "utf8");
    if (!source.includes("@tagjs/ui/vite")) {
      warn(`${viteConfig} 未注册 @tagjs/ui/vite 插件`);
    } else {
      ok(`${viteConfig} 已注册 @tagjs/ui/vite`);
    }
    if (!source.includes("dedupe")) {
      dim("  建议在 resolve.dedupe 中列出 vue、vue-router，避免双份运行时报错");
    }
  }

  const styles = [
    "src/styles.css",
    "src/style.css",
    "app/assets/main.css",
    "assets/css/main.css",
  ].find((file) => existsSync(join(cwd, file)));
  if (!styles) {
    warn("未找到样式入口（src/styles.css 或 app/assets/main.css）");
  } else if (!readFileSync(join(cwd, styles), "utf8").includes("@tagjs/ui")) {
    warn(`${styles} 未引入 @tagjs/ui`);
  } else {
    ok(`${styles} 已引入 @tagjs/ui`);
  }
  return problems;
}

function checkEntry(cwd, isNuxt) {
  const problems = [];

  if (isNuxt) {
    const appFile = ["app/app.vue", "app.vue"].find((file) => existsSync(join(cwd, file)));
    if (!appFile) {
      warn("未找到 app/app.vue（Nuxt 的页面挂载入口）");
      problems.push("缺少 app/app.vue");
    } else {
      ok(`${appFile} 存在`);
    }
    return problems;
  }

  const indexFile = join(cwd, "index.html");
  if (!existsSync(indexFile)) {
    warn("未找到 index.html（Vite 入口页面）");
    problems.push("缺少 index.html");
    return problems;
  }

  const source = readFileSync(indexFile, "utf8");
  if (/\bid=["']app["']/u.test(source)) {
    ok('index.html 包含 id="app" 挂载节点');
  } else {
    warn('index.html 缺少 id="app" 的挂载节点，createTagTagApp().mount("#app") 会失败');
  }

  if (/src=["'][^"']*\/src\/[^"']+["']/u.test(source)) {
    ok("index.html 已引用 /src 入口脚本");
  } else {
    warn("index.html 未引用 /src 入口脚本（如 /src/main.ts）");
    problems.push("index.html 未引用 /src/main.ts");
  }

  const mainFile = ["src/main.ts", "src/main.js", "src/main.tsx", "src/main.jsx"].find((file) =>
    existsSync(join(cwd, file)),
  );
  if (!mainFile) {
    dim("  未找到 src/main.ts，若入口改名请同步 index.html");
  }
  return problems;
}

function checkEngines(pkg) {
  const range = pkg?.engines?.node;
  if (!range) return [];
  if (compareVersion(process.versions.node, range) >= 0) return [];
  warn(`package.json 要求 Node ${range}，当前 ${process.versions.node}`);
  return [`Node 版本低于 package.json 要求（${range}）`];
}

function checkTagjsVersions(cwd, pkg) {
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  const names = ["@tagjs/core", "@tagjs/ui"].filter((name) => declared[name]);
  if (names.length < 2) return [];

  // file:/workspace: 等协议在声明里写法不同，按实际安装版本（或其中的语义化版本号）比较。
  const versions = names.map((name) => {
    const installed = installedVersion(cwd, name);
    if (installed) return installed;
    const matched = /\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/u.exec(declared[name]);
    return matched ? matched[0] : declared[name];
  });

  if (new Set(versions).size <= 1) return [];
  warn(
    `@tagjs 包版本不一致：${names.map((name, index) => `${name}@${versions[index]}`).join("、")}`,
  );
  return ["@tagjs 包版本不一致"];
}

function checkDependencies(cwd, isNuxt) {
  const pkg = readJson(join(cwd, "package.json"));
  const declared = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const problems = [];
  const required = isNuxt ? NUXT_REQUIRED : [...REQUIRED, ...REQUIRED_DEV];

  for (const [name, role] of required) {
    const installed = installedVersion(cwd, name);
    if (!declared[name]) {
      warn(`未声明 ${name}（${role}）`);
      problems.push(`缺少依赖 ${name}`);
    } else if (!installed) {
      warn(`已声明但未安装 ${name}（执行安装命令后生效）`);
      problems.push(`未安装 ${name}`);
    } else {
      ok(`${name} ${installed}`);
    }
  }

  for (const host of ["@tagjs/ui", "@tagjs/core"]) {
    if (existsSync(join(cwd, "node_modules", ...host.split("/"), "node_modules", "vue"))) {
      warn(`${host} 下存在独立的 vue 副本，检查是否漏配 resolve.dedupe`);
    }
  }

  if (isNuxt && !declared["vue-tsc"]) {
    dim("  Nuxt 项目建议安装 vue-tsc，pnpm check 才能做类型检查");
  }

  if (!existsSync(join(cwd, "node_modules"))) {
    dim("  尚未安装依赖，运行安装命令后会得到更完整的检查结果");
  }
  return problems;
}

function runDoctor(cwd = process.cwd()) {
  info(`工作目录 ${cwd}`);
  const problems = [...checkNode(), ...checkPackageManager()];
  const pkgFile = join(cwd, "package.json");

  if (!existsSync(pkgFile)) {
    warn("当前目录没有 package.json，跳过项目检查");
  } else {
    const pkg = readJson(pkgFile);
    const workspaceFile = join(cwd, "pnpm-workspace.yaml");
    const isWorkspaceRoot =
      pkg.private &&
      existsSync(workspaceFile) &&
      /^packages:/m.test(readFileSync(workspaceFile, "utf8"));
    if (isWorkspaceRoot) {
      dim("检测到 workspace 根目录，仅检查环境；请进入具体应用目录再运行 doctor。");
    } else {
      const isNuxt = ["nuxt.config.ts", "nuxt.config.js", "nuxt.config.mjs"].some((file) =>
        existsSync(join(cwd, file)),
      );
      problems.push(...checkConfig(cwd));
      problems.push(...checkEntry(cwd, isNuxt));
      problems.push(...checkEngines(pkg));
      problems.push(...checkTagjsVersions(cwd, pkg));
      problems.push(...checkDependencies(cwd, isNuxt));
    }
  }

  if (problems.length) {
    console.log(`\n发现 ${problems.length} 个问题：`);
    for (const problem of problems) console.log(`  - ${problem}`);
    return 1;
  }

  console.log("");
  if (hasCommand(detectPackageManager())) ok("环境与项目检查通过");
  return 0;
}

// eslint-disable-next-line no-control-regex -- 仅用于去除 JSON 输出里的 ANSI 颜色码
const ANSI_PATTERN = /\u001B\[[0-9;]*m/g;

/** 捕获文本输出，转换为结构化结果（JSON 模式与文本模式共用同一套检查逻辑）。 */
function collect(cwd) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.map(String).join(" "));
  let code;
  try {
    code = runDoctor(cwd);
  } finally {
    console.log = original;
  }
  const plainLines = lines.map((line) => line.replace(ANSI_PATTERN, ""));
  const problems = [];
  let inSummary = false;
  for (const line of plainLines) {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("发现") && trimmed.includes("个问题")) {
      inSummary = true;
      continue;
    }
    if (inSummary && trimmed.startsWith("- ")) problems.push(trimmed.slice(2));
  }
  return { code, lines: plainLines, problems };
}

export function doctor(cwd = process.cwd(), options = {}) {
  if (!options.json) return runDoctor(cwd);
  const { code, lines, problems } = collect(cwd);
  console.log(
    JSON.stringify(
      { cwd, node: process.versions.node, ok: code === 0, problems, checks: lines },
      null,
      2,
    ),
  );
  return code;
}
