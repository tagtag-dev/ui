/** `tagtag doctor`：检查运行环境与当前项目的关键依赖。 */
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  MIN_NODE,
  checkNodeVersion,
  commandVersion,
  createPrinter,
  detectPackageManager,
  findWorkspaceRoot,
  installedVersion,
  readJson,
  satisfiesVersion,
} from "./utils.mjs";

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

function checkNode(printer) {
  const current = process.versions.node;
  if (checkNodeVersion(current)) {
    printer.ok(`Node ${current}`);
    return [];
  }
  printer.warn(`Node ${current} 低于要求的 ${MIN_NODE}`);
  return [`Node 版本过低，请升级到 ${MIN_NODE} 以上`];
}

/** 只在目标目录探测一次，避免在不同目录/重复调用时得出不一致的结果。 */
function checkPackageManager(cwd, printer) {
  const detected = detectPackageManager(cwd);
  const version = commandVersion(detected);
  if (version) {
    printer.ok(`${detected} ${version}`);
    return [];
  }
  printer.warn(`未检测到 ${detected}，请安装后重试（pnpm 推荐：corepack enable）`);
  return [`${detected} 不可用`];
}

/** 读不出来的文件（断链符号链接、同名目录、权限不足）不应让 doctor 直接崩掉。 */
function readText(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
}

/** 汇总构建配置：vite.config.* 常只是入口，插件与 dedupe 会拆到 build/ 下。 */
function configSources(cwd, entry) {
  const files = [entry];
  const buildDir = join(cwd, "build");
  if (existsSync(buildDir)) {
    const walk = (dir) => {
      for (const name of readdirSync(dir).sort()) {
        const full = join(dir, name);
        let isDirectory = false;
        try {
          isDirectory = statSync(full).isDirectory();
        } catch {
          continue;
        }
        if (isDirectory) walk(full);
        else if (/\.[cm]?[jt]s$/u.test(name)) files.push(relative(cwd, full).split("\\").join("/"));
      }
    };
    walk(buildDir);
  }
  const sources = files
    .map((file) => ({ file, text: readText(join(cwd, file)) }))
    .filter((source) => source.text !== undefined);
  return { sources, text: sources.map((source) => source.text).join("\n") };
}

function checkConfig(cwd, printer) {
  const problems = [];
  const nuxtConfig = ["nuxt.config.ts", "nuxt.config.js", "nuxt.config.mjs"].find((file) =>
    existsSync(join(cwd, file)),
  );
  const viteConfig = ["vite.config.ts", "vite.config.js", "vite.config.mts"].find((file) =>
    existsSync(join(cwd, file)),
  );

  if (nuxtConfig) {
    const source = readText(join(cwd, nuxtConfig)) ?? "";
    if (source.includes("@tagjs/ui/nuxt")) {
      printer.ok(`${nuxtConfig} 已启用 @tagjs/ui/nuxt`);
    } else {
      printer.warn(`${nuxtConfig} 的 modules 未包含 @tagjs/ui/nuxt`);
      problems.push(`缺少 @tagjs/ui/nuxt 模块注册`);
    }
    if (!source.includes("@pinia/nuxt")) {
      printer.warn(`${nuxtConfig} 未启用 @pinia/nuxt（主题与标签 Store 依赖 Pinia）`);
      problems.push("缺少 @pinia/nuxt 模块注册");
    }
  } else if (!viteConfig) {
    printer.warn("未找到 vite.config.* 或 nuxt.config.*");
    problems.push("缺少构建配置");
  } else {
    const { sources, text } = configSources(cwd, viteConfig);
    if (text.includes("@tagjs/ui/vite")) {
      const where = sources
        .filter((source) => source.text.includes("@tagjs/ui/vite"))
        .map((source) => source.file);
      printer.ok(`${where.join("、")} 已注册 @tagjs/ui/vite`);
    } else {
      printer.warn(`${viteConfig} 未注册 @tagjs/ui/vite 插件`);
      problems.push("未注册 @tagjs/ui/vite 插件");
    }
    if (!text.includes("dedupe")) {
      printer.dim("  建议在 resolve.dedupe 中列出 vue、vue-router，避免双份运行时报错");
    }
  }

  const styles = [
    "src/styles.css",
    "src/style.css",
    "app/assets/main.css",
    "assets/css/main.css",
  ].find((file) => existsSync(join(cwd, file)));
  const css = styles ? readText(join(cwd, styles)) : undefined;
  if (!styles) {
    printer.warn("未找到样式入口（src/styles.css 或 app/assets/main.css）");
    problems.push("缺少样式入口");
  } else if (css === undefined) {
    printer.warn(`${styles} 无法读取`);
    problems.push(`${styles} 无法读取`);
  } else if (!css.includes("@tagjs/ui")) {
    printer.warn(`${styles} 未引入 @tagjs/ui`);
    problems.push(`${styles} 未引入 @tagjs/ui`);
  } else {
    printer.ok(`${styles} 已引入 @tagjs/ui`);
  }
  return problems;
}

function checkEntry(cwd, isNuxt, printer) {
  const problems = [];

  if (isNuxt) {
    const appFile = ["app/app.vue", "app.vue"].find((file) => existsSync(join(cwd, file)));
    if (!appFile) {
      printer.warn("未找到 app/app.vue（Nuxt 的页面挂载入口）");
      problems.push("缺少 app/app.vue");
    } else {
      printer.ok(`${appFile} 存在`);
    }
    return problems;
  }

  const indexFile = join(cwd, "index.html");
  if (!existsSync(indexFile)) {
    printer.warn("未找到 index.html（Vite 入口页面）");
    problems.push("缺少 index.html");
    return problems;
  }

  const source = readText(indexFile);
  if (source === undefined) {
    printer.warn("index.html 无法读取");
    problems.push("index.html 无法读取");
    return problems;
  }
  if (/\bid=["']app["']/u.test(source)) {
    printer.ok('index.html 包含 id="app" 挂载节点');
  } else {
    printer.warn('index.html 缺少 id="app" 的挂载节点，createTagTagApp().mount("#app") 会失败');
    problems.push('index.html 缺少 id="app" 挂载节点');
  }

  if (/src=["'][^"']*\/src\/[^"']+["']/u.test(source)) {
    printer.ok("index.html 已引用 /src 入口脚本");
  } else {
    printer.warn("index.html 未引用 /src 入口脚本（如 /src/main.ts）");
    problems.push("index.html 未引用 /src/main.ts");
  }

  const mainFile = ["src/main.ts", "src/main.js", "src/main.tsx", "src/main.jsx"].find((file) =>
    existsSync(join(cwd, file)),
  );
  if (!mainFile) {
    printer.dim("  未找到 src/main.ts，若入口改名请同步 index.html");
  }
  return problems;
}

function checkEngines(pkg, printer) {
  const range = pkg?.engines?.node;
  if (!range) return [];
  if (satisfiesVersion(process.versions.node, range)) return [];
  printer.warn(`package.json 要求 Node ${range}，当前 ${process.versions.node}`);
  return [`Node 版本低于 package.json 要求（${range}）`];
}

function checkTagjsVersions(cwd, pkg, printer) {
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
  printer.warn(
    `@tagjs 包版本不一致：${names.map((name, index) => `${name}@${versions[index]}`).join("、")}`,
  );
  return ["@tagjs 包版本不一致"];
}

/** workspace 里同一个 vue 会经由符号链接出现在多处，只有解析到不同实体才算重复。 */
function sameRealpath(left, right) {
  try {
    return realpathSync(left) === realpathSync(right);
  } catch {
    return false;
  }
}

function checkDependencies(cwd, isNuxt, pkg, printer) {
  const declared = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const problems = [];
  const required = isNuxt ? NUXT_REQUIRED : [...REQUIRED, ...REQUIRED_DEV];

  for (const [name, role] of required) {
    const installed = installedVersion(cwd, name);
    if (!declared[name]) {
      if (installed) {
        // 由宿主包的 peer 依赖或 pnpm 提升提供，不必重复声明。
        printer.dim(`  ${name} ${installed}（由依赖间接提供，无需重复声明）`);
      } else {
        printer.warn(`未声明 ${name}（${role}）`);
        problems.push(`缺少依赖 ${name}`);
      }
    } else if (!installed) {
      printer.warn(`已声明但未安装 ${name}（执行安装命令后生效）`);
      problems.push(`未安装 ${name}`);
    } else {
      printer.ok(`${name} ${installed}`);
    }
  }

  for (const host of ["@tagjs/ui", "@tagjs/core"]) {
    const nested = join(cwd, "node_modules", ...host.split("/"), "node_modules", "vue");
    const top = join(cwd, "node_modules", "vue");
    if (existsSync(nested) && existsSync(top) && !sameRealpath(nested, top)) {
      printer.warn(`${host} 下存在独立的 vue 副本，检查是否漏配 resolve.dedupe`);
    }
  }

  if (!declared["vue-tsc"]) {
    printer.warn(
      isNuxt
        ? "未声明 vue-tsc（nuxt typecheck 依赖它做类型检查）"
        : "未声明 vue-tsc，.vue 单文件组件类型检查会缺失",
    );
  } else if (!isNuxt && !(pkg.scripts?.check ?? "").includes("vue-tsc")) {
    printer.warn("check 脚本未包含 vue-tsc，当前只做格式 / lint 检查而非完整 .vue 类型检查");
  }

  if (!existsSync(join(cwd, "node_modules"))) {
    printer.dim("  尚未安装依赖，运行安装命令后会得到更完整的检查结果");
  }
  return problems;
}

function runDoctor(cwd, printer) {
  printer.info(`工作目录 ${cwd}`);
  const problems = [...checkNode(printer), ...checkPackageManager(cwd, printer)];
  const pkgFile = join(cwd, "package.json");

  if (!existsSync(pkgFile)) {
    printer.warn("当前目录没有 package.json，跳过项目检查");
  } else {
    let pkg;
    try {
      pkg = readJson(pkgFile);
    } catch (error) {
      printer.warn(`package.json 无法解析：${error.message}`);
      problems.push("package.json 无法解析");
    }

    if (pkg) {
      if (findWorkspaceRoot(cwd) === resolve(cwd)) {
        printer.dim("检测到 workspace 根目录，仅检查环境；请进入具体应用目录再运行 doctor。");
      } else {
        const isNuxt = ["nuxt.config.ts", "nuxt.config.js", "nuxt.config.mjs"].some((file) =>
          existsSync(join(cwd, file)),
        );
        problems.push(...checkConfig(cwd, printer));
        problems.push(...checkEntry(cwd, isNuxt, printer));
        problems.push(...checkEngines(pkg, printer));
        problems.push(...checkTagjsVersions(cwd, pkg, printer));
        problems.push(...checkDependencies(cwd, isNuxt, pkg, printer));
      }
    }
  }

  if (problems.length) {
    printer.line(`\n发现 ${problems.length} 个问题：`);
    for (const problem of problems) printer.line(`  - ${problem}`);
    return { code: 1, problems };
  }

  printer.line("");
  printer.ok("环境与项目检查通过");
  return { code: 0, problems };
}

// eslint-disable-next-line no-control-regex -- 仅用于去除 JSON 输出里的 ANSI 颜色码
const ANSI_PATTERN = /\u001B\[[0-9;]*m/g;

export function doctor(cwd = process.cwd(), options = {}) {
  if (!options.json) return runDoctor(cwd, createPrinter()).code;

  const lines = [];
  const printer = createPrinter((line) => lines.push(line));
  const { code, problems } = runDoctor(cwd, printer);
  console.log(
    JSON.stringify(
      {
        cwd,
        node: process.versions.node,
        ok: code === 0,
        problems,
        checks: lines.map((line) => line.replace(ANSI_PATTERN, "")),
      },
      null,
      2,
    ),
  );
  return code;
}
