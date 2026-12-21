# 0.0.7

发布日期：2026-12-21 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本收口历史兼容层，把配置、HTTP、消息与鉴权统一到运行时上下文；同时对核心、组件与设计器的边界输入做系统性加固。

## BREAKING

- **移除全局兼容门面**：`@tagjs/core` 删除 `./http`（`http`、`request`、`getToken` / `setToken`、`addRequestInterceptor` / `addResponseInterceptor` / `addErrorInterceptor`、`clearInterceptors`、`onUnauthorized`）与 `services/message`（`message`、`open` / `update` / `dismiss` / `clear`、`connectMessageDriver`、`defaultMessageBus`）模块，改用 `createTagTag()` / `useTagTag()` 返回的上下文：`tagtag.http`、`tagtag.messages`、`tagtag.getToken()` / `setToken()`。
- **移除旧配置 API**：`configureTagTag`、`useTagTagConfig`、`resetTagTagConfig` 与 `registerAffix` 删除。应用配置改用 `createTagTag({ config })`，运行期更新改用 `patchTagTagConfig()`；固定标签通过 `createTagTag({ affix })` 声明。
- **`@tagjs/ui/vue` 不再转出旧配置 API**：移除 `configureTagTag` / `useTagTagConfig` 再导出；`createTagTagApp()` 返回值新增 `tagtag` 上下文，挂载前可直接取用 `http` / `messages`。
- **Nuxt 模块对齐上下文**：`@tagjs/ui/nuxt` 不再注入 `configureTagTag` 兼容层，自动导入由 `useTagTagConfig` 改为 `useTagTag`。
- **`@tagjs/pro` 仅保留子入口**：删除根入口及 `useLicenseStore`、`parseLicenseKey`、`PRO_FEATURES` 等历史许可证工具，改为从 `@tagjs/pro/designer`、`@tagjs/pro/flow` 导入。
- **CLI 模板改用上下文**：生成项目以 `useTagTag().messages` / `getToken()` / `config` 替换 `message`、`getToken`、`useTagTagConfig`；`validateName` 兼容别名删除。

### 升级指引

```ts
// 旧写法
import { message, http, getToken, configureTagTag, useTagTagConfig } from "@tagjs/core";
configureTagTag({ apiBase: "/api" });
message.success("已保存");
await http.get("/users");
const config = useTagTagConfig();

// 新写法
import { createTagTag, useTagTag } from "@tagjs/core";
const tagtag = createTagTag({ config: { apiBase: "/api" } });
const { messages, http, getToken, config } = tagtag;
messages.success("已保存");
await http.get("/users");
```

## 加固

- **数值边界**：尺寸、索引、分页、进度、文件数量、坐标、历史步数等统一按有限值归一化，`NaN` / `Infinity` / 负数不再产生错误切片、无效网格或越界渲染。
- **浏览器与宿主能力**：`cancelAnimationFrame`、`scrollBy`、`scrollIntoView`、`getComputedStyle`、`matchMedia`、`MutationObserver`、`clipboard`、`structuredClone` 等缺失时安全降级，SSR 与纯 Node 环境不再抛错。
- **HTTP 与缓存**：重试退避对 `attempt` / `base` / `max` 归一化并限制指数上限；请求缓存容量与 TTL 对非法值回退；会话 / 登出竞态与消息总线异常不再逃逸。
- **设计器与流程**：`historyLimit` / `editWindowMs` 归一化；节点与连线端点对非有限坐标归零；移动、复制与字段插入索引对非法值安全；自动布局间距回退默认。
- **回退默认**：未知 `tone` / `status` / `mode`、非法 CSS 选择器、损坏的持久化数据与循环引用 JSON 均回退到安全默认值。

## 工程

- **依赖安全**：`pnpm-workspace.yaml` 覆盖修复传递依赖漏洞，新增根 `audit` 脚本与每周审计工作流，并按 high 级别阻断。
- **Node 矩阵**：`Check` / `Test` 采用 Node 22 / 24 双版本矩阵，验证 `engines.node >=22.22.3` 承诺。
- **覆盖率门禁**：Core / Pro 接入覆盖率门禁，Pro 补齐边缘分支测试。
- **发布校验**：新增 `verify:release` 与发布后工作流，按包轮询 npm registry 并执行 `@tagjs/cli example` 冒烟；`check:versions` 校验模板版本表与根 catalog 一致。
- **文档站 SEO**：路由级描述、canonical / OG / Twitter 元信息、`sitemap.xml` 与 `noindex` 404；静态部署补齐安全头与指纹资源缓存。
- **依赖更新**：新增 Dependabot 配置。

## 修复

- 修复后台 / 门户数据闭环与一致性：部门成环校验、角色 / 用户 / 菜单联动、门户任务与应用详情数据。
- 修复 CI `dry_run` 误触发发布后校验、发布后版本步骤引号与版本发布 PR 的 changeset 校验。
- 文档与 Skills 清理已删除 API 的引用，更新为上下文写法。

## 发布校验

- 公开组件 73 个（`@tagjs/ui` 73 / `@tagjs/pro` 10），`docs:check` 分类登记、API 与演示覆盖通过。
- 单测：UI 134 文件 / 1015 例、Core 26 文件 / 223 例、Pro 24 文件 / 218 例、CLI 63 例全部通过。
- UI 覆盖率：statements 89.92% / branches 82.64% / functions 89.26% / lines 92.53%（门槛 85 / 80 / 84 / 88）。
- 体积预算：124 个 chunk / 148.8 KB（预算 160 KB），最大 chunk 5.2 KB（预算 7 KB）。
- `pnpm check`（格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖）、`pnpm test`、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size` 全部通过。
