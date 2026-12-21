# 接入排查

## `Failed to resolve component: U*`

宿主消费 `node_modules/@tagjs/ui/src` 时，Nuxt UI 的 unplugin 默认排除 `node_modules`，导致组件模板里的 `U*` 解析失败。

```ts
ui({ scanPackages: ["@tagjs/ui", "@tagjs/core"] });
```

0.0.4+ 的 `ui()` 已默认包含这两个包；旧版本需手动加。

## 重复实例 / 插件报错

- `@nuxt/ui` 被注册两次：只保留 `ui()`，删除额外的 `@nuxt/ui/vite` 或 `unplugin-vue-components`。
- `vue` / `pinia` 出现多份：检查宿主与库是否锁定了不同大版本，peer 由宿主统一提供。
- Nuxt 里同时用了模块与 Vite 插件：二选一，Nuxt 只用模块。

## 深色模式首屏闪白

`themeBoot` 的 `storagePrefix` 与 `createTagTagApp`（或 Nuxt `tagtag.storagePrefix`）不一致时，首屏读不到持久化主题。

```ts
ui({ themeBoot: { storagePrefix: "my-app" } });
```

## `@latest` 装到的不是最新版

pnpm 11+ 默认 `minimumReleaseAge=1440`（1 天），`@latest` 只解析发布满 24 小时的版本：

```bash
pnpm dlx @tagjs/cli@<version> init my-app -t vue
```

或在 `pnpm-workspace.yaml` 用 `minimumReleaseAgeExclude` 放行 `@tagjs/*`。

## 样式不生效 / 图标不显示

- 确认已 `@import "@tagjs/ui";`。
- 用 `@source` 扫描应用源码（`src/**/*.{vue,ts}` 或 Nuxt 的 `app/` 各目录）。
- 图标是字符串（`i-lucide-*`），需要 `@nuxt/icon` 或 Nuxt UI 的图标集成；Nuxt 模块已自动安装。

## 401 反复跳登录

- 检查 `apiBase` 是否与后端一致，登录接口是否返回 `token`。
- 自定义 `auth` 适配器时确认实现了 `login` / `fetchSession`（`logout`、`updateProfile` 可选）。
- 401 会清空令牌并触发上下文 `tagtag.unauthorized` 订阅；避免在 401 处理里再次发起受保护请求。

## 开发期源码 vs 构建产物

`exports` 同时提供 `development`（`src`）与 `import`（`dist`）。Vite dev 走源码，构建走产物；出现「dev 正常、build 缺样式 / 缺组件」时先对比两种条件解析到的文件。

更多见 `docs/UI-INTEGRATION.md`。
