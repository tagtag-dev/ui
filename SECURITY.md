# 安全策略

TAGTAG UI（`@tagjs/*`）重视安全问题。仓库包含组件库、CLI 脚手架、低代码设计器与示例应用，默认以开源仓库形式维护。

## 支持的版本

| 版本         | 是否接收安全更新 |
| ------------ | ---------------- |
| 最新 `0.0.x` | 是               |
| 更早版本     | 否，请先升级     |

当前 `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 使用 fixed 版本组，同版本一起发布，请尽量保持四个包版本一致。

## 报告漏洞

**请不要在公开 Issue 中披露漏洞细节、利用代码或受影响的内部地址。**

请通过 GitHub Security Advisories 私密报告：

<https://github.com/tagtag-dev/ui/security/advisories/new>

报告时请尽量包含：

- 受影响的包、版本与入口（例如 `@tagjs/ui`、`@tagjs/ui/vite`、`@tagjs/cli`）；
- 影响范围与严重程度判断（XSS、信息泄露、依赖劫持、路径穿越、原型污染等）；
- 最小复现步骤、PoC 或相关代码片段；
- 运行环境（Vue / Nuxt / Vite+ / Node 版本，浏览器或 SSR）；
- 是否已公开或告知第三方。

## 响应流程

1. 确认收到报告后，维护者会在 **3 个工作日内** 进行初步评估并回复。
2. 确认问题后，会与报告者协商修复方案与披露时间，通常为 **7–14 天**；复杂问题可能延长。
3. 修复会通过 Changesets 发布新版本，并在 GitHub Release / `docs/release-notes/<version>/` 中说明影响与修复版本。
4. 修复发布后，经报告者同意可公开致谢。

## 使用方安全建议

- **样式与内容渲染**：组件默认转义 Vue 模板插值；不要将未净化的用户内容传入 `v-html` 或自定义插槽。`MessageProvider` / `Alert` 等展示类组件关闭转义前需自行消毒。
- **依赖供应链**：请锁定 lockfile，并在 CI 中运行 `pnpm audit` 或组织内部的依赖安全扫描；不要在生产环境直接消费 `development` 导出条件。
- **CLI 模板**：脚手架生成的代码需要按项目安全基线补充 CSP、鉴权与接口白名单；演示账号（如 `admin / admin123`）仅用于本地演示，上线前必须关闭 `demo` 模式。

感谢你帮助 TAGTAG UI 更安全。
