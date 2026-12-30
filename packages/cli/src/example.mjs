/** `tagtag example vue|nuxt`：从仓库固定 Git 标签拉取完整示例并按目标项目重写元数据。 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { downloadTemplate } from "giget";
import {
  FRAMEWORK_VERSION,
  displayName,
  examplePackageJson,
  exampleReadme,
  storagePrefix,
} from "./templates.mjs";

const DEFAULT_REPO = "github:tagtag-dev/ui";

/** 默认跟随框架版本对应的发布标签，避免示例里的依赖版本与 CLI 不一致。 */
export function defaultExampleRef() {
  return `v${FRAMEWORK_VERSION.replace(/^[^\d]*/, "")}`;
}

export function exampleRef(ref) {
  return ref || process.env.TAGTAG_EXAMPLE_REF || defaultExampleRef();
}

export function exampleSource(kind, ref) {
  const repo = process.env.TAGTAG_EXAMPLE_REPO || DEFAULT_REPO;
  return `${repo}/examples/${kind}#${exampleRef(ref)}`;
}

/** 逐文件复制：避免 `cpSync` 在受限环境里整批复制被策略拦截，也便于保持覆盖语义。 */
function copyDirectory(source, target) {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source)) {
    if (entry === ".DS_Store" || entry === "Thumbs.db" || entry === "desktop.ini") continue;
    const from = join(source, entry);
    const to = join(target, entry);
    if (statSync(from).isDirectory()) copyDirectory(from, to);
    else writeFileSync(to, readFileSync(from));
  }
}

/** 本地目录仅用于测试或离线调试（`TAGTAG_EXAMPLE_TEMPLATE`）。 */
function copyLocal(source, target, cwd) {
  const dir = resolve(cwd, source);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    throw new Error(`本地示例目录不存在：${source}`);
  }
  copyDirectory(dir, target);
}

export async function fetchExample(kind, target, options = {}) {
  const local = options.template ?? process.env.TAGTAG_EXAMPLE_TEMPLATE;
  if (local) {
    copyLocal(local, target, options.cwd ?? process.cwd());
    return resolve(options.cwd ?? process.cwd(), local);
  }
  const source = exampleSource(kind, options.ref);
  await downloadTemplate(source, {
    dir: target,
    force: true,
    silent: true,
  });
  return source;
}

function patchConfig(kind, target, name) {
  const file = join(target, kind === "nuxt" ? "app/config/app.ts" : "src/config/app.ts");
  if (!existsSync(file)) return;
  const prefix = storagePrefix(name);
  const display = JSON.stringify(displayName(name));
  let code = readFileSync(file, "utf8");
  if (kind === "nuxt") {
    code = code
      .replace(/export const APP_NAME = "[^"]*";/, `export const APP_NAME = "${name}";`)
      .replace(
        /export const APP_STORAGE_PREFIX = "[^"]*";/,
        `export const APP_STORAGE_PREFIX = "${prefix}";`,
      );
  } else {
    code = code
      .replace(/appName: "[^"]*"/, `appName: "${name}"`)
      .replace(
        /export const APP_STORAGE_PREFIX = "[^"]*";/,
        `export const APP_STORAGE_PREFIX = "${prefix}";`,
      );
  }
  writeFileSync(file, code, "utf8");

  // 界面顶部标题与页签后缀默认值也跟随项目名，避免生成后仍显示 TAGTAG ADMIN。
  const envFile = join(target, kind === "nuxt" ? "app/config/env.ts" : "src/config/env.ts");
  if (existsSync(envFile)) {
    let envCode = readFileSync(envFile, "utf8");
    if (kind === "nuxt") {
      envCode = envCode
        .replace(/titleSuffix: "TAGTAG ADMIN"/, `titleSuffix: ${display}`)
        .replace(/adminTitle: "TAGTAG ADMIN"/, `adminTitle: ${display}`);
    } else {
      envCode = envCode
        .replace(
          /titleSuffix: env\.VITE_APP_TITLE_SUFFIX \|\| "TAGTAG ADMIN"/,
          `titleSuffix: env.VITE_APP_TITLE_SUFFIX || ${display}`,
        )
        .replace(
          /adminTitle: env\.VITE_APP_ADMIN_TITLE \|\| "TAGTAG ADMIN"/,
          `adminTitle: env.VITE_APP_ADMIN_TITLE || ${display}`,
        );
    }
    writeFileSync(envFile, envCode, "utf8");
  }

  const envExample = join(target, ".env.example");
  if (kind === "vue" && existsSync(envExample)) {
    let example = readFileSync(envExample, "utf8");
    example = example
      .replace(
        /^VITE_APP_TITLE_SUFFIX=TAGTAG ADMIN$/m,
        `VITE_APP_TITLE_SUFFIX=${displayName(name)}`,
      )
      .replace(/^VITE_APP_ADMIN_TITLE=TAGTAG ADMIN$/m, `VITE_APP_ADMIN_TITLE=${displayName(name)}`);
    writeFileSync(envExample, example, "utf8");
  }
}

function patchTitle(kind, target, name) {
  if (kind !== "vue") return;
  const file = join(target, "index.html");
  if (!existsSync(file)) return;
  const html = readFileSync(file, "utf8").replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${displayName(name)}</title>`,
  );
  writeFileSync(file, html, "utf8");
}

/** 下载完成后把示例自身名字改写为项目名，并生成与所选包管理器匹配的 package.json / README。 */
export function prepareExample(kind, target, { name, pm }) {
  patchConfig(kind, target, name);
  patchTitle(kind, target, name);
  writeFileSync(join(target, "package.json"), examplePackageJson(kind, name, pm), "utf8");
  writeFileSync(join(target, "README.md"), exampleReadme(kind, name, pm), "utf8");
}

export function listFiles(dir, base = dir, out = []) {
  for (const entry of readdirSync(dir).sort()) {
    if (entry === ".DS_Store" || entry === "Thumbs.db" || entry === "desktop.ini") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) listFiles(full, base, out);
    else out.push(relative(base, full).split("\\").join("/"));
  }
  return out;
}
