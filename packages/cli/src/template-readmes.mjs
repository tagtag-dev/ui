/**
 * CLI 生成项目的 README 文案。
 *
 * <p>独立成模块，避免 `templates.mjs` 同时承载版本表、模板清单与长段文档字符串。
 */
import { INSTALL_COMMANDS, RUN_COMMANDS } from "./utils.mjs";

/** README 中的命令跟随实际包管理器，避免生成 npm 项目却提示 pnpm。 */
function installCommand(pm) {
  return [pm, ...(INSTALL_COMMANDS[pm] ?? ["install"])].join(" ");
}

function scriptCommand(pm, script) {
  return (RUN_COMMANDS[pm] ?? RUN_COMMANDS.pnpm)(script).join(" ");
}

/** 终端表格按显示宽度对齐：中日韩字符占两列，与 oxfmt 的 markdown 表格一致。 */
function displayWidth(text) {
  let width = 0;
  for (const char of text) {
    width +=
      /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/.test(
        char,
      )
        ? 2
        : 1;
  }
  return width;
}

function markdownTable(head, rows) {
  const widths = head.map((cell, index) =>
    Math.max(displayWidth(cell), ...rows.map((row) => displayWidth(row[index]))),
  );
  const line = (cells) =>
    `| ${cells.map((cell, index) => cell + " ".repeat(widths[index] - displayWidth(cell))).join(" | ")} |`;
  return [
    line(head),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map(line),
  ].join("\n");
}

function projectReadme(name, pm, commands, notes = []) {
  return `# ${name}

由 \`@tagjs/cli\` 生成的 TagTag Framework 项目。

\`\`\`bash
${installCommand(pm)}
${scriptCommand(pm, "dev")}
\`\`\`

${markdownTable(
  ["命令", "说明"],
  commands.map(([command, text]) => [`\`${command}\``, text]),
)}

文档：https://ui.tagtag.cn
${notes.length ? `\n${notes.join("\n\n")}\n` : ""}`;
}

export function vueReadme(name, pm, routesFile = "src/routes.ts") {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 演示账号",
      "- 管理员：`admin` / `admin123`（全部权限）\n- 普通成员：`user` / `user123`（验证非管理员登录；轻量模板未做按钮级权限拦截）",
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、Pinia、主题、路由）",
        `- \`${routesFile}\`：路由表，新增页面时在这里注册`,
        "- `src/layouts/AdminLayout.vue`：后台外壳（侧栏 + 顶栏 + 用户菜单）",
        "- `src/pages/`：登录、概览、用户、部门、菜单、设置页面",
        "- `src/auth/mock.ts`：本地鉴权适配器，接入后端时删除",
        "- `src/data/admin.ts`：用户 / 部门 / 菜单演示数据",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
      "## 接入后端",
      "删除 `src/auth/mock.ts` 与 `src/main.ts` 里的 `auth`、`demo: false`，默认就走 HTTP 登录（`POST /auth/login`、`GET /auth/me`、`POST /auth/logout`）。",
    ],
  );
}

/** 空白模板没有登录与后台模块，README 不要沿用轻量后台的目录说明。 */
export function blankReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、主题、路由）",
        "- `src/routes.ts`：路由表，新增页面时在这里注册",
        "- `src/pages/Home.vue`：欢迎页与上手步骤",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
    ],
  );
}

export function nuxtReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动 Nuxt 开发服务器"],
      [scriptCommand(pm, "build"), "静态构建（输出 .output/public）"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "Nuxt 类型检查"],
    ],
    [
      "## 演示账号",
      "- 管理员：`admin` / `admin123`（全部权限）\n- 普通成员：`user` / `user123`（验证非管理员登录；轻量模板未做按钮级权限拦截）",
      "## 目录",
      [
        "- `app/pages/`：页面即路由（登录、概览、用户、部门、菜单、设置）",
        "- `app/layouts/admin.vue`：后台外壳（侧栏 + 顶栏 + 用户菜单）",
        "- `app/middleware/auth.global.ts`：登录守卫，未登录跳 `/login`",
        "- `app/auth/mock.ts`：本地鉴权适配器，接入后端时删除",
        "- `app/data/admin.ts`：用户 / 部门 / 菜单演示数据",
        "- `nuxt.config.ts` 的 `tagtag` 字段：应用名、存储前缀与业务配置",
      ].join("\n"),
      "## 接入后端",
      "删除 `app/auth/mock.ts`，去掉 `app/app.vue` 里的适配器赋值，默认就走 HTTP 登录（`POST /auth/login`、`GET /auth/me`、`POST /auth/logout`）。",
    ],
  );
}

function vueExampleReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 目录",
      [
        "- `src/main.ts`：入口，`bootstrap()` 按顺序完成装配",
        "- `src/bootstrap/`：错误处理、演示菜单、401 跳转与挂载",
        "- `src/router/index.ts`：登录 / 门户 / 后台三层路由，`meta.keepAlive` 控制标签缓存",
        "- `src/config/`：`VITE_*` 环境变量转为应用配置（标题、配色、演示开关）与品牌覆盖",
        "- `src/pages/{auth,portal,admin}/`、`src/layouts/`：按域分组的登录、门户与后台页面，以及后台 / 门户外壳",
        "- `src/stores/`、`src/data/`、`src/components/`、`src/composables/`：状态、演示数据与共用组件",
        "- `build/`：Vite 构建配置（图标白名单、分包、接口代理、HTML 标题）",
      ].join("\n"),
      "## 环境变量",
      "复制 `.env.example` 为 `.env` 调整标题、配色、接口地址；保持 `VITE_DEMO=true` 时不请求后端。",
    ],
  );
}

function nuxtExampleReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动 Nuxt 开发服务器"],
      [scriptCommand(pm, "build"), "静态构建（输出 .output/public）"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "Nuxt 类型检查"],
    ],
    [
      "## 目录",
      [
        "- `nuxt.config.ts`：`@tagjs/ui/nuxt` 模块、`tagtag` 配置与 Nitro static 产物",
        "- `app/pages/`：文件式路由，`admin/*` 对应后台页面（薄包装）",
        "- `app/views/{auth,portal,admin}/`：按域分组的页面实现，`new` / `[id]` 等多条路由复用同一视图",
        "- `app/layouts/`：后台与门户布局，外壳位于 `app/shells/`",
        "- `app/middleware/auth.global.ts`：登录守卫",
        "- `app/config/`：应用名、存储前缀、业务配置与品牌覆盖",
        "- `app/stores/`、`app/data/`、`app/components/`、`app/composables/`：状态、演示数据与共用组件",
      ].join("\n"),
      "## 说明",
      "`ssr: false` + Nitro static：产物是纯静态文件，可直接托管到 CDN 或对象存储。",
    ],
  );
}

export function exampleReadme(kind, name, pm = "pnpm") {
  return kind === "nuxt" ? nuxtExampleReadme(name, pm) : vueExampleReadme(name, pm);
}
