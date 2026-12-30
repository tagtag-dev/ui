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

export function vueReadme(name, pm, routesFile = "src/router.ts") {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "typecheck"), "vue-tsc 类型检查（含 .vue）"],
      [scriptCommand(pm, "check"), "vue-tsc 类型检查 + vp check 格式与 lint 检查"],
    ],
    [
      "## 演示账号",
      [
        '- 管理员：`admin` / `admin123`（`["*"]` 全部权限，可见全部侧栏菜单与操作按钮）',
        "- 普通成员：`user` / `user123`（仅有 `dashboard:view`、`user:view`：侧栏只显示概览与用户管理，直接访问其他后台路由会跳回概览，用户页只读、不显示新增/编辑/启停/删除按钮）",
        "- 权限来源：路由 `meta.permission` 与按钮 `v-permission` 都由 `createTagTagApp` 默认装配的守卫与指令处理；菜单数据里的 `permission` 决定侧栏项是否可见。前端隐藏只做交互约束，真实接口仍须由后端鉴权。",
      ].join("\n"),
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、Pinia、主题、路由）",
        `- \`${routesFile}\`：路由表，新增页面时在 children 里注册并配置 \`meta.permission\``,
        "- `src/layouts/AdminLayout.vue`：后台外壳，侧栏按菜单数据、启用状态、排序与当前账号权限实时生成",
        "- `src/pages/`：登录、概览、用户、部门、菜单、设置页面",
        "- `src/stores/admin.ts`：共享 Pinia 演示数据（跨页面保留修改，刷新页面重置）",
        "- `src/utils/menu.ts`：侧栏生成与菜单表单校验纯函数",
        "- `src/auth/mock.ts`：本地鉴权适配器，接入后端时移除",
        "- `src/data/admin.ts`：用户 / 部门 / 菜单初始演示数据",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
      "## 自定义页面与侧栏",
      "1. 在 `src/pages/` 新建页面组件，并在 `src/router.ts` 的 `AdminLayout` children 中注册（设置 `meta.title`，需要权限控制时加 `meta.permission`）。",
      "2. 到「菜单管理」新增一条「菜单」记录，填入相同的路径与权限标识（或留空权限标识表示所有登录用户可见），保存后侧栏立即出现；也可以在 `src/data/admin.ts` 的 `menus` 种子中预置。",
      "3. 目录记录会成为侧栏分组标题；「菜单管理」里的启用开关、排序、改名与删除都会直接反映到侧栏，按钮记录用于维护权限点目录，不会直接渲染进侧栏。",
      "## 接入后端",
      [
        "> 注意：框架 `demo` 配置默认是 `true`。**务必保留 `demo: false`**，只移除自定义的本地 mock 适配器，不要删掉 `demo: false`。",
        "",
        "1. 修改 `src/main.ts`：删除 `createMockAuthAdapter` 的 import 和 `auth: createMockAuthAdapter(),` 一行，保留 `demo: false`，并按需设置 `apiBase`（默认 `/api`）。",
        "2. 删除 `src/auth/mock.ts`。此时自动使用默认 HTTP 鉴权适配器，请求 `${apiBase}/auth/login`（`POST`）、`${apiBase}/auth/me`（`GET`）、`${apiBase}/auth/logout`（`POST`）。",
        "3. 登录响应需为 `{ token, user, roles, permissions }`，会话恢复响应需为 `{ user, roles, permissions }`（`user` 至少含 `id`、`username`、`displayName`）。若后端接口路径或外层包裹结构不同，向 `auth` 传入自定义 `TagTagAuthAdapter` 做字段转换，而不要打开 `demo`。",
      ].join("\n"),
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
      [scriptCommand(pm, "typecheck"), "vue-tsc 类型检查（含 .vue）"],
      [scriptCommand(pm, "check"), "vue-tsc 类型检查 + vp check 格式与 lint 检查"],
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
      '- 管理员：`admin` / `admin123`（`["*"]` 全部权限）\n- 普通成员：`user` / `user123`（仅有 `dashboard:view`、`user:view`：侧栏只显示概览与用户管理，页面权限在会话恢复后检查、按钮通过 `v-permission` 控制）',
      "## 目录",
      [
        "- `app/pages/`：页面即路由（`definePageMeta` 的 `permission` 控制页面权限）",
        "- `app/layouts/admin.vue`：后台外壳，侧栏按菜单数据、启用状态、排序与当前账号权限实时生成",
        "- `app/middleware/auth.global.ts`：登录守卫，未登录跳 `/login`",
        "- `app/stores/admin.ts`：共享 Pinia 演示数据（跨页面保留修改，刷新页面重置）",
        "- `app/utils/menu.ts`：侧栏生成与菜单表单校验纯函数",
        "- `app/auth/mock.ts`：本地鉴权适配器，接入后端时移除",
        "- `app/data/admin.ts`：用户 / 部门 / 菜单初始演示数据",
        "- `nuxt.config.ts` 的 `tagtag` 字段：应用名、存储前缀与业务配置",
      ].join("\n"),
      "## 接入后端",
      "删除 `app/auth/mock.ts`，去掉 `app/app.vue` 里的适配器赋值，**保留 `nuxt.config.ts` 中的 `demo: false`**（框架 `demo` 默认为 `true`），默认走 HTTP 登录（`${apiBase}/auth/login`、`${apiBase}/auth/me`、`${apiBase}/auth/logout`，`apiBase` 默认 `/api`）。登录响应需为 `{ token, user, roles, permissions }`。",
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
      [scriptCommand(pm, "typecheck"), "vue-tsc 类型检查（含 .vue）"],
      [scriptCommand(pm, "check"), "vue-tsc 类型检查 + vp check 格式与 lint 检查"],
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
